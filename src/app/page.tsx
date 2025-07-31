import { CoinTable } from "@/components/CoinTable";

export default function home(){
  return(
    <main className="min-h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-extrabold pt-8 pb-8 text-center text-teal-400">Crypto Dashboard</h1>
      <CoinTable/>
    </main>
  )
}