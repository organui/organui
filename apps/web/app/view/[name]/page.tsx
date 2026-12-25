import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { blockPages } from "@/lib/blocks"
import { registryBlocks, registryTemplates } from "@/lib/registry"

type Props = { params: Promise<{ name: string }> }

const pages = [...registryBlocks, ...registryTemplates]

export const dynamicParams = false

export function generateStaticParams() {
  return pages.map(({ name }) => ({ name }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params
  const block = pages.find((entry) => entry.name === name)
  // Previews open from /blocks and /templates; the listing is the page to index.
  return block
    ? {
        title: block.title,
        alternates: { canonical: block.href },
        robots: { index: false },
      }
    : {}
}

export default async function Page({ params }: Props) {
  const { name } = await params
  const Block = blockPages[name]
  if (!Block) notFound()
  return <Block />
}
