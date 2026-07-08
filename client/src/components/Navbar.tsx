import { ArrowUpRightIcon, BikeIcon, ChevronDownIcon, LogOutIcon, MapPinIcon, MenuIcon, PackageIcon, SearchIcon, ShieldIcon, ShoppingCartIcon, UserIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";


const Navbar = () => {
    const user: any = {name: "John Doe", email: "john@example.com"  , isAdmin: true}
const {cartCount, setIsCartOpen} = useCart();

const [searchQuery, setSearchQuery] = useState("");
const [userMenuOpen, setUserMenuOpen] = useState(false);
const navigate = useNavigate();


const handleSearchSubmit = (e: React.SubmitEvent) => {

  e.preventDefault();
  if(searchQuery.trim()){
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery("");
  }
}

const handleLogout = () => {
  setUserMenuOpen(false);
  navigate("/");
}


  return (
    <nav className="bg-white sticky top-0 z-50 border-b border-app-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-4">
      {/* Logo */  }

      <Link to="/" className="flex items-center gap-2 text-[22px] font-medium shrink-0">
        <BikeIcon size={24}/> Instacart
      </Link>
      <div className="w-full flex items-center justify-end gap-4 lg:gap-10">

        {/** NavLinks - Desktop */}
        <div className="hidden md:flex items-center gap-6 text-sm text-zinc-600">
<Link to="/" className="">Inicio</Link>
<Link to="/products" className="">Productos</Link>
<Link to="/deals" className="text-app-orange">Ofertas</Link>
        </div>
        {/** search */}
        <form onSubmit={handleSearchSubmit} className="hidden sm:flex flex-1 max-w-sm text-xs sm:text-sm">
            <div className="relative w-full">
                <SearchIcon  className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500"/>
                <input type="text" placeholder="Buscar productos..."
                 value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)}
                  className="w-full pl-8 p-2 bg-orange-50 rounded-full ring ring-app-orange/15 focus:ring-app-orange/30" />

            </div>
        </form>
         {/** right Actions */}
         <div className="flex items-center gap-3">
          {/** cart  */}
          <button className="relative p-2 rounded-xl" onClick={()=>setIsCartOpen(true)}>
            <ShoppingCartIcon  className="size-5 text-zinc-900"/>
            {cartCount > 0 && <span className="absolute -top-1 -right-1 size-4 bg-app-orange text-white text-[10px] rounded-full flex-center">{cartCount}</span>}
          </button>


          {/** User */}
          <div className="relative">
            {user ? (
              <button onClick={()=>setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-2">
                <div className="size-7 rounded-full bg-green-950 text-white flex-center ">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                 <ChevronDownIcon className="size-3 text-zinc-500" />
                 </button>
            ) :(
        <div className="flex gap-2">


<Link to="/login" className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-950 rounded-full hover:bg-green-950-light transition-colors">
<UserIcon size={16}/>
  Iniciar sesión
</Link>
{userMenuOpen ? <XIcon className="hidden" onClick={()=>setUserMenuOpen(!userMenuOpen)}/> 
: <MenuIcon  className="md:hidden" onClick={()=>setUserMenuOpen(!userMenuOpen)}/> }



        </div>
            )}

{userMenuOpen && (
  <>
  <div className="fixed inset-0 z-40" onClick={()=>setUserMenuOpen(false)}>
<div className="absolute right-0 mt-2.5 w-56 bg-white rounded-xl shadow-lg border border-app-border py-2 z-50 animate-fade-In">
  {user && (
    <div className="px-4 py-2 border-b border-app-border">
      <p className="text-sm font-medium text-zinc-900">{user?.name}</p>
      <p className="text-xs text-zinc-500">{user?.email}</p>
     
    </div>
  )}
  <div onClick={()=>setUserMenuOpen(false)} className="">
{!user && <Link to='/login'><UserIcon size={16}/>  Iniciar sesión</Link>}
{user && <Link to='/orders' className="dropdown-link"><PackageIcon size={16} />Mis órdenes</Link>}
{user && <Link to='/addresses' className="dropdown-link"><MapPinIcon size={16} />Mis direcciones</Link>}
{user && <Link to='/products' className="dropdown-link md:hidden"><ArrowUpRightIcon size={16} />Mis productos</Link>}
{user && <Link to='/deals' className="dropdown-link"><PackageIcon size={16} /> Ofertas</Link>}
{user?.isAdmin && (
  <Link to='/admin/products' className="dropdown-link"><ShieldIcon className="text-app-orange-dark" size={16} />
   <span className="text-app-orange-dark">Panel de Administración</span></Link>
)}
{user  && (
  <div className="border-t border-app-border pt-1">
   <button onAbort={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-app-error hover:bg-red-50 w-full transition-colors">

<LogOutIcon size={16} /> Cerrar sesión

   </button>
  </div>
)}
  </div>

</div>
  </div>
  
  </>
)}
          </div>

         </div>

      </div>
      </div>
    </nav>
  )
};

export default Navbar
