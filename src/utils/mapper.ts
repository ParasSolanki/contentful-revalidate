import type {
  ChainModifiers,
  Entry,
  EntrySkeletonType,
  LocaleCode,
} from "contentful";

type InspirationContentEntry = Entry<
  EntrySkeletonType,
  ChainModifiers,
  LocaleCode
>;

export function mapInspirationContentEntryToAlgoliaPayload(
  entry: InspirationContentEntry
) {
  return {
    entityId: entry.sys.id,
    title: entry.fields.title,
    slug: entry.fields.slug,
    type: entry.fields.articleType,
    brand: entry.fields.brand,
    createdAt: entry.sys.createdAt,
    space: entry.fields.space ?? undefined,
    colorGroup: entry.fields.colorGroup ?? undefined,
    designStyle: entry.fields.designStyle ?? undefined,
    productCategory: entry.fields.productCategory ?? undefined,
    productKeys: entry.fields.productKeys ?? undefined,
    productSubCategory: entry.fields.productSubCategory ?? undefined,
    thumbnailImage: entry.fields.thumbnail ?? undefined,
    shortDescription: entry.fields.shortDescription ?? undefined,
    description: entry.fields.description ?? undefined,
    publishedDate: entry.fields.publishedDate ?? undefined,
  };
}
