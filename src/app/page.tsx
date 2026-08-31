import { ChromeNotes, PayloadWorkbench } from "@/components/payload-workbench";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">Chrome DevTools · Network</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Copy object ทั้งก้อน ที่ root ของ Payload
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          DevTools เวอร์ชันใหม่ไม่เปิดเมนูคลิกขวาที่ {"{…}"} ด้านบนสุดของ Request Body อีกแล้ว
          วาง payload ที่นี่แล้วคลิกขวาที่ root ได้เหมือนเดิม
        </p>
      </header>
      <ChromeNotes />
      <PayloadWorkbench />
    </main>
  );
}
