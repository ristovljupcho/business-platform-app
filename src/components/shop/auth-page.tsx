import Image from "next/image";

export function AuthPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-container grid items-center gap-8 py-12 md:grid-cols-2 lg:gap-16">
      <div className="relative hidden aspect-square overflow-hidden rounded-xl md:block">
        <Image
          src="/images/jewellery-pearl.png"
          alt=""
          fill
          sizes="45vw"
          className="object-cover"
        />
      </div>
      <div className="grid min-w-0 justify-items-center">{children}</div>
    </div>
  );
}
