import { XIcon } from "lucide-react";


const AddressForm = ({resetForm, handleSubmit, form, setForm, editingId} : any) => {
  return (
    <>
      {/** overlay */}
    

    <div className="fixed inset-0 bg-black/40 z-50" />

{/** form container */}


<div onClick={resetForm}   className="fixed inset-0 z-50 flex-center p-4">

    <form onClick={e => e.stopPropagation()} onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in">


        {/** form header */}

        <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-app-green">{editingId ? "Editar Direccion" : "Agregar nueva Direccion"} </h2>
            <button type="button" onClick={resetForm} className="p-2 hover:bg-app-cream rounded-lg" >
                <XIcon className="size-5 " onClick={resetForm} />
            </button>
        </div>

        {/** form fields */}
        <div className="space-y-4">
<div className="">
    <label className="block text-sm font-medium text-app-green mb-1.5">Label</label>
    <input type="text" placeholder="Casa, Trabajo, Etc." required className="w-full px-4 py-2.5 text-sm rounded-xl border border-app-border focus:border-app-green outline-none"  value={form.label} onChange={(e) => setForm({...form, label: e.target.value})}/>
</div>
<div className="">
    <label className="block text-sm font-medium text-app-green mb-1.5">Dirección de la calle</label>
    <input type="text"  required className="w-full px-4 py-2.5 text-sm rounded-xl border border-app-border focus:border-app-green outline-none"  value={form.address} onChange={(e) => setForm({...form, address: e.target.value})}/>
</div>
<div className="grid grid-cols-2 gap-3">
    <div className="">
    <label className="block text-sm font-medium text-app-green mb-1.5">Ciudad</label>
    <input type="text"  required className="w-full px-4 py-2.5 text-sm rounded-xl border border-app-border focus:border-app-green outline-none"  value={form.city} onChange={(e) => setForm({...form, city: e.target.value})}/>
</div>
 <div className="">
    <label className="block text-sm font-medium text-app-green mb-1.5">Estado</label>
    <input type="text"  required className="w-full px-4 py-2.5 text-sm rounded-xl border border-app-border focus:border-app-green outline-none"  value={form.state} onChange={(e) => setForm({...form, state: e.target.value})}/>
</div>

</div>
<div className="grid grid-cols-2 gap-3">
     <div className="">
    <label className="block text-sm font-medium text-app-green mb-1.5">Codigo Postal</label>
    <input type="text"  required className="w-full px-4 py-2.5 text-sm rounded-xl border border-app-border focus:border-app-green outline-none"  value={form.zipCode} onChange={(e) => setForm({...form, zipCode: e.target.value})}/>

</div>
 <div className="flex items-end pb-1">
    <label className="block text-sm font-medium text-app-green mb-1.5">
        <input type="checkbox" className="mr-2" checked={form.isDefault} onChange={(e) => setForm({...form, isDefault: e.target.checked})}/>
        <span className="text-sm text-app-text">Establecer por defecto</span>
    </label>

    
</div>
</div>



        </div>
        {/** submit button */}
        <button type="submit" className="mt-6 w-full py-3 bg-app-green text-white font-semibold rounded-xl hover:bg-green-light transition-colors">
{editingId ? "Actualizar Direccion" : "Agregar Direccion"}
        </button>
    </form>

</div>

    </>
  )
}

export default AddressForm
