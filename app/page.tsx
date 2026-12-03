import { HomeAccount } from "@/components/HomeAccount";
import { RoomCodeForm } from "@/components/RoomCodeForm";
import { BrandTape } from "@/components/ui/BrandTape";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-5 pt-8 pb-12">
      <h1>
        <BrandTape />
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-ink">방 만들고 링크나 코드 보내면, 다 같이 되는 때를 찾아줌</p>
      <div className="mt-8">
        <RoomCodeForm />
      </div>
      <hr className="my-8 border-t-[1.5px] border-dashed border-rule" />
      <HomeAccount />
    </main>
  );
}
