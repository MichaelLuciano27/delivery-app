import { useEffect, useState } from "react";
import type { Product } from "../../types";
import { dummyProducts } from "../../assets/assets";
import { Link } from "react-router-dom";

import { ArrowRightIcon } from "lucide-react";
import ProductCard from "../ProductCard";


const PopularProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(()=>{
        setProducts(dummyProducts.slice(0,10))
    },[])
  return (
    <section className="pb-16">
      <div className="max-w-7xl mx-auto">
<div className="flex items-center justify-between mb-8">
<div className="">
    <h2 className="text-2xl font-semibold">Productos Populares </h2>
    <p className="text-sm text-app-text-light mt-1">Los productos mejor valorados de esta temporada.</p>
</div>
<Link className="text-sm font-semibold text-app-orange-dark flex items-center gap-1 transition-colors" to="/products"> 
Ver Todos <ArrowRightIcon className="size-4" />
</Link>
</div>
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
    {products.map((product)=>(
<ProductCard key={product._id} product={product} />
    ))}
    
</div>
      </div>
    </section>
  )
}

export default PopularProducts
