import { PayloadWorkbench } from "@/components/payload-workbench";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-medium tracking-wide text-primary">Payload Snap</p>
        <h1 className="text-3xl font-semibold tracking-tight">ยิงคำขอแบบ Postman</h1>
        <p className="max-w-2xl text-muted-foreground">
          วาง URL แล้วกด Send ระบบห่อ payload เป็น JSON คีย์ param ให้ก่อนยิง ไม่เติมฟิลด์อื่น
          บันทึกคำขอเป็น collection ได้ในเครื่องนี้
        </p>
      </header>
      <PayloadWorkbench />
    </main>
  );
}
