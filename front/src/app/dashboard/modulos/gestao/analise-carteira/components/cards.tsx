import Image from "next/image";

export default function CardsComponentsAnaliseCarteira({
  title,
  value,
  src,
  width,
  height,
  onClick,
}: {
  title: string;
  value: number;
  src: string;
  width: number;
  height: number;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer py-2 px-4 flex flex-row justify-between items-center w-full h-20 bg-white rounded-md shadow-md"
    >
      <div className="py-2 flex flex-col items-start justify-between">
        <span className="text-base font-semibold font-cairo text-left text-cinza-medio">{title}</span>
        <span className="text-xl font-semibold font-cairo text-black texl-left">{value}</span>
      </div>
      <div className="flex justify-center p-2">
        <Image src={src} width={width} height={height} alt={title} />
      </div>
    </div>
  );
}