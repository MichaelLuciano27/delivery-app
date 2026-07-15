import {Inngest} from 'inngest'
import { prisma } from '../config/prisma.js';
import sendEmail from '../config/nodemailer.js';
import { cron } from 'inngest';

const LOW_STOCKTHRESHOLD=10;

export const inngest = new Inngest({id: "grocery-delivery"});

const checkLowStock = inngest.createFunction({
    id: "check-low-stock",
    name: "Alerta de Stock bajo",
    triggers: [{event:"inventory/stock.updated"}]
},
async ({event, step}) =>{

    const {productId} = event.data;
    const product = await step.run('fetch-product', async ()=>{
        return await prisma.product.findUnique({ where: {id: productId}})
    })

    if(!product || product.stock === null || product.stock >= LOW_STOCKTHRESHOLD){
        return {skipped: true, stock: product?.stock}
    }

    await step.run("send-low-stock-email", async ()=>{
        const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(",").map((e)=> e.trim()) : [];

        if(adminEmails.length === 0) return {skipped: true, reason: "No Admin Emails"};

        await sendEmail({
            to: adminEmails.join(","),
            subject: `Alerta de bajo nivel de existencias:  ${product.name}`,
            body: `<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden;">
                        <div style="background: linear-gradient(135deg, #dc2626, #ef4444); padding: 24px 28px;">
                            <h2 style="color: #fff; margin: 0; font-size: 20px;">Alerta de bajo nivel de existencias</h2>
                        </div>
                        <div style="padding: 28px;">
                            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
                                ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 64px; height: 64px; border-radius: 12px; object-fit: cover;" />` : ""}
                                <div>
                                    <h3 style="margin: 0 0 4px; font-size: 18px; color: #111827;">${product.name}</h3>
                                    <p style="margin: 0; font-size: 14px; color: #6b7280;">${product.category} • ${product.unit}</p>
                                </div>
                            </div>
                            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 16px; text-align: center;">
                                <p style="margin: 0 0 4px; font-size: 13px; color: #991b1b; font-weight: 600;">EXISTENCIAS ACTUALES</p>
                                <p style="margin: 0; font-size: 32px; font-weight: 700; color: #dc2626;">${product.stock}</p>
                                <p style="margin: 4px 0 0; font-size: 12px; color: #6b7280;">unidades restantes</p>
                            </div>
                            <p style="margin: 20px 0 0; font-size: 13px; color: #9ca3af; text-align: center;">Por favor, reponga este artículo lo antes posible.</p>
                        </div>
                    </div>`
        })
    })

    return {alerted: true, product: product.name, stock: product.stock}

});

// Monthly Offers Email (1st of every month - payday)

const sendMonthlyOffers = inngest.createFunction({
id: "send-monthly-offers",
name: "Ofertas mensuales de día de pago",
triggers: [cron("0 10 1 * *")]
}, async ({step})=> {
    const {deals, users} = await step.run("fetch-deals-and-users", async ()=> {
        const products = await prisma.product.findMany({
            where: {stock: {gt: 0}}, 
            orderBy: {originalPrice: "desc"},
            take: 6,

        })

        const allUsers = await prisma.user.findMany({select: {name: true, email: true}})

        return {deals: products, users: allUsers}
    })

    if(users.length === 0 || deals.length === 0){
        return {skipped: true, reason: "Sin ofertas de usuario"}
    }

    let sentCount = 0;

    // send in batches of 10 to avoid overwhelming mail server
    const batchSize = 10;

    for (let i = 0; i < users.length; i+= batchSize) {
        const batch = users.slice(i, i + batchSize );

        await step.run(`send-offers-batch-${i}`, async ()=>{
            for(const u of batch){
                await sendEmail({
                    to: u.email,
                    subject:  `Selecciones frescas solo para ti!`,
                    body: `<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden;">
                
                <div style="background: linear-gradient(135deg, #f97316, #fb923c); padding: 24px 28px;">
                    <h2 style="color: #fff; margin: 0; font-size: 20px;">Fresh Picks Just For You!</h2>
                    <p style="color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 13px;">
                       Ofertas exclusivas para empezar bien el mes.
                    </p>
                </div>

                <div style="padding: 28px;">
                    <p style="margin: 0 0 20px; font-size: 15px; color: #374151;">
                        Hola <strong>${u.name}</strong>,¡Echa un vistazo a las mejores selecciones de este mes!
                    </p>

                    <table width="100%" cellpadding="0" cellspacing="0">
                        ${deals
                            .reduce((rows: any, _, i: number) => {
                                if (i % 3 === 0) {
                                    rows.push(deals.slice(i, i + 3));
                                }
                                return rows;
                            }, [])
                            .map(
                                (row: any) => `
                                <tr>
                                    ${row
                                        .map(
                                            (p: any) => `
                                            <td style="width: 33%; padding: 8px; vertical-align: top;">
                                                <div style="border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; text-align: center;">
                                                    ${p.image ? `<img src="${p.image}" alt="${p.name}" style="width: 100%; height: 100px; object-fit: cover;" />` : ""}
                                                    <div style="padding: 10px;">
                                                        <p style="margin: 0; font-size: 13px; font-weight: 600; color: #111827;">
                                                            ${p.name}
                                                        </p>
                                                        <p style="margin: 4px 0 0; font-size: 15px; font-weight: 700; color: #16a34a;">
                                                            $${p.price.toFixed(2)}
                                                            ${p.originalPrice > p.price ? `<span style="font-size: 11px; color: #9ca3af; text-decoration: line-through; margin-left: 4px;">$${p.originalPrice.toFixed(2)}</span>` : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>`
                                        )
                                        .join("")}
                                </tr>`
                            )
                            .join("")}
                    </table>

                    <div style="text-align: center; margin-top: 24px;">
                        <a href="${process.env.CLIENT_URL || "http://localhost:5173"}/products"
                           style="display: inline-block; background: #16a34a; color: #fff; padding: 12px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;">
                           Shop All Deals →
                        </a>
                    </div>
                </div>
            </div> `
                })
            }
        })
        sentCount += batch.length;
        
    }
    return {sent: sentCount}

})

// Auto-Assing Rider after 5 Minutes

const autoAssingRider = inngest.createFunction({
    id: 'auto-assign-rider',
    name: "Asignar Automáticamente al Repartidor",
    triggers: [{event: "order/placed"}]
}, async ({event, step})=>{
    const {orderId} = event.data;

    // wait 5 minutes before attempting assigment
    await step.sleep("wait-5-min", "5m");
    const result = await step.run("assing-rider", async ()=>{
        const order = await prisma.order.findUnique({ where: {id: orderId}})

        // Skip if order doesn't exist, already assigned, or cancelled

        if(!order) return {skipped: true, reason: "Pedido no encontrado"};
        if(order.deliveryPartnerId) return {skipped: true, reason: "Ya asignado"};
        if(["Cancelado", "Entregado"].includes(order.status as string)) return {skipped: true, reason:`Pedido es ${order.status}`};

        // find an active rider not currently delivering

        const busyOrders = await prisma.order.findMany({
            where: {
                status: { in: ["Asignado", "Empacado", "En reparto"]},
                deliveryPartnerId: {not: null}
            },
             select: {deliveryPartnerId: true}
        })

        const busyRiderIds = busyOrders.map((o)=> o.deliveryPartnerId)
        const availableRider = await prisma.deliveryPartner.findFirst({
            where: {
                isActive: true,
                id: {notIn: busyRiderIds as string[]}
            }
        })
        if(!availableRider) return {skipped: true, reason: "No hay conductores disponibles."}

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const history = (Array.isArray(order.statusHistory) ? order.statusHistory : []) as any[];

        history.push({
            status: "Asignado",
            note: `Auto-assigned to ${availableRider.name}`,
            timestamp: new Date(),

        })

        await prisma.order.update({
            where: {id: orderId},
            data: {
                deliveryPartnerId: availableRider.id,
                deliveryOtp: otp,
                status: "Asignado",
                statusHistory: history,
            }
        })

        return {
            assigned: true,
            riderId: availableRider.id,
            riderName: availableRider.name,
            orderId: orderId,
        }
    })

    return result



})


export const functions = [checkLowStock, sendMonthlyOffers, autoAssingRider];
