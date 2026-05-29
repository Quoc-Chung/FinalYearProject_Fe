import { login } from "@/assets/sign-in"

export function AuthHero() {
  return (
    <aside className="relative hidden h-[1250px] w-full max-w-[920px] self-center overflow-hidden rounded-r-3xl border border-zinc-200 border-l-0 bg-zinc-50 lg:block xl:h-[870px] dark:border-zinc-800 dark:bg-zinc-950">
      <img
        src={login}
        alt="Tech marketplace preview"
        className="h-full w-full object-cover object-center opacity-75"
      />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/20 to-transparent p-6">
        <p className="text-sm font-medium text-zinc-200">TechCycle</p>
        <h3 className="mt-1 text-xl font-semibold text-white xl:text-2xl">
          Mua ban do cong nghe nhanh, an toan, minh bach.
        </h3>
        <p className="mt-2 text-sm text-zinc-300/90">
          Dang nhap de tiep tuc trao doi, quan ly bai dang va ket noi voi nguoi
          mua ban uy tin.
        </p>
      </div>
    </aside>
  )
}

