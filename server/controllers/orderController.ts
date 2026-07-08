import { Request, Response } from 'express';

import { prisma } from '../config/prisma.js';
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

}

// get user orders
// GET /api/order/orders
export const createOrder = async (req: Request, res: Response) => {}
