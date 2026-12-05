import { Storefront } from "@/components/saas/workspace";
export default async function Page({params}:{params:Promise<{slug:string}>}){return <Storefront slug={(await params).slug}/>}
