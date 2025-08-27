
export default function CardsComponentsAnaliseUsuario({title, value} : {title: string, value: string | number}) {
  return (
    <div className="w-[300px] h-[80px] bg-white rounded-md shadow-md flex flex-col justify-between items-start p-4">
      <span className="font-cairo font-semibold text-base text-cinza-medio">{title}</span>
      <span className="font-cairo font-semibold text-xl text-black">{value}</span>
    </div>
  );
}