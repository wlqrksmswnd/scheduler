import { CreateRoomForm } from "@/components/CreateRoomForm";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-4 pt-8">
      <h1 className="text-2xl font-bold">📅 약속 잡기</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-500">방을 만들고 링크를 보내면, 다 같이 되는 시간을 찾아줘요.</p>
      <CreateRoomForm />
    </main>
  );
}
