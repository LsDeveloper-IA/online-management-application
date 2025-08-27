export default function ButtonsComponentsAnaliseUsuario({label} : {label: string}) { 
  return (
    <div>
      <button className="w-[782.5px] h-[135.75px] bg-white rounded-md shadow-md font-cairo font-bold text-4xl
      transform transition-transform duration-300 ease-in-out 
      hover:scale-105
      ">{label}</button>
    </div>
  )
}