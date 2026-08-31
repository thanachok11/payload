import { PayloadWorkbench } from "@/components/payload-workbench";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">ห่อ payload ด้วย {`{{param}}`}</h1>
        <p className="max-w-2xl text-muted-foreground">วางของที่ได้มา กด Copy ได้บล็อก {`{{param}}`} ไม่เติมฟิลด์อื่น</p>
      </header>
      <PayloadWorkbench />
    </main>
  );
}
