import { PayloadWorkbench } from "@/components/payload-workbench";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">ห่อ payload เป็น JSON คีย์ param</h1>
        <p className="max-w-2xl text-muted-foreground">
          วางก้อนที่ได้มา กด Copy จะได้ JSON รูป {"{"} &quot;param&quot;: {"{"} ... {"}"} {"}"} จัดย่อหน้าให้แล้ว ไม่เติมฟิลด์
        </p>
      </header>
      <PayloadWorkbench />
    </main>
  );
}
