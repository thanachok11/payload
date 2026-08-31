import { PayloadWorkbench } from "@/components/payload-workbench";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">วาง payload แล้ว Copy เป็น JSON</h1>
        <p className="max-w-2xl text-muted-foreground">
          วางก้อนจาก Network แล้วกด Copy จะได้ JSON ครบฟิลด์นัดหมาย ที่ parse ได้ทันที
        </p>
      </header>
      <PayloadWorkbench />
    </main>
  );
}
