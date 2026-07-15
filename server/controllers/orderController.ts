import { Request, Response } from 'express';

import { prisma } from '../config/prisma.js';
import { inngest } from '../inngest/index.js';
// create order
// POST /api/order

export const createOrder = async (req: Request, res: Response) => {

    const {items, shippingAddress, paymentMethod} = req.body;

    // check if items is empty

    if(!items || items.length === 0) {
        return res.status(400).json({message: 'No order items'});
    }

    // look up actual prices from database

    const productsIds = items.map((i: any) => i.product);
    const products = await prisma.product.findMany({ where: {id: {in: productsIds}}});

    const productMap : Record<string, (typeof products)[0]> = {};

    products.forEach((p: any) => { productMap[p.id] = p});


    // check if product is in stock 
    for(const item of items){
        const product = productMap[item.product]
        if(!product || (product.stock ?? 0) < item.quantity){
            return res.status(404).json({message: "Producto fuera de stock o no encontrado"});

        }
    }

    const orderItems = items.map((item: any) => {
const dbProduct = productMap[item.product];
if (!dbProduct) throw new Error(`Product ${item.product} not found in database`);

return {
    product: dbProduct.id,
    name: dbProduct.name,
    image: dbProduct.image,
    price: dbProduct.price,
    quantity: item.quantity,
    unit: dbProduct.unit,
}
    })
    const subtotal = orderItems.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);

    const deliveryFee = subtotal > 20 ? 0 : 1.99; // free delivery for orders over $100

    const tax = Math.round(subtotal * 0.08 * 100) / 100; // 10% tax
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

    const order = await prisma.order.create({
        data: { 
            userId: req.user!.id,
            items: orderItems,
            shippingAddress,
            paymentMethod,
            subtotal,
            deliveryFee,
            tax,
            total,
            statusHistory: [{status: "Realizado", note: "Pedido realizado satisfactoriamente", timestamp: new Date()}],
        }
    })

    if(paymentMethod === 'tarjeta'){
        // stripe payment link


    }

    res.json({order})

    // decrease stock of products
    for(const item of orderItems){
        await prisma.product.update({
            where: {id: item.product},
            data: {stock: {decrement: item.quantity}}
        })
    }

    // send stock update events for each product in the order
    for(const item of orderItems){
        await inngest.send({name: "inventory/stock.updated", data: {productId: item.product}})
    }

    await inngest.send({ name: "order/placed", data: {orderId: order.id}})

}

// get user orders
// GET /api/order/orders
export const getUserOrders = async (req: Request, res: Response) => {
    const {status} = req.query;

    const where: any = {
        userId: req.user!.id,
        NOT: [{paymentMethod: "tarjeta", isPaid: false}] // exclude unpaid card orders
    }

    if(status && status !== 'todos'){
        where.status = status;
    }

    const orders = await prisma.order.findMany({ where, include: { deliveryPartner: {select: {name: true, phone: true}} },orderBy: { createdAt: 'desc' },
    
    });

    res.json({ orders });
}

// get single order
// GET /api/order/:id
export const getOrder = async (req: Request, res: Response) => {
    const order = await prisma.order.findFirst({ where: {id: req.params.id as string, userId: req.user!.id}, include: { deliveryPartner: {select: {name: true, phone: true, 
        avatar: true, vehicleType: true}} } });

        if(!order){
            return res.status(404).json({message: 'Pedido no encontrado'});
        }

        res.json({ order })
}

// UPDATE order status (admin )
// PUT /api/order/:id/status

export const updateOrderStatus = async (req: Request, res: Response) => {
    const {status, note} = req.body;
    const order = await prisma.order.findUnique({ where: {id: req.params.id as string} });


    
        if(!order){
            return res.status(404).json({message: 'Pedido no encontrado'});
        }

        const history = (Array.isArray(order.statusHistory) ? order.statusHistory : []) as any[];
        
        history.push({status, note: note || `Order ${status.toLowerCase()}`, timestamp: new Date()});

        const updateOrder = await prisma.order.update({
            where: {id: req.params.id as string},
            data: {status, statusHistory: history}
        })

        res.json({order: updateOrder})
}

// Get all orders
// GET /api/orders/all

export const getAllOrders = async (req: Request, res: Response) => {
    
    

    const orders = await prisma.order.findMany({
         where:{NOT: [{paymentMethod: "tarjeta", isPaid:false}]}, 
         include: {
            user: {select: {name: true, email: true}},
            deliveryPartner: {select: {name: true, phone: true, email: true}}
             },
         orderBy: { createdAt: 'desc' },
    
    });

    res.json({ orders });
}

// get order location
// GET /api/orders/:id/location

export const getOrderLocaction = async (req: Request, res: Response) => {

    const order = await prisma.order.findFirst({
        where: {id: req.params.id as string, userId: req.user!.id},
        select: {liveLocation: true, status: true}
    })

    if(!order) return res.status(404).json({message: "Pedido no encontrado"});
    res.json({liveLocation: order.liveLocation, status: order.status})
 }