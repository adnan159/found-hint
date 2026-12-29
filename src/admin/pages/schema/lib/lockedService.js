/**
 * A sample row as the editor reads it, for the locked view.
 */
export function lockedState(row) {
  const node = row.node ?? {};

  return {
    id: row.id,
    from_google: false,
    values: {
      name: node.name ?? "",
      description: node.description ?? "",
      service_type: "",
      status: "active",
      image: { mode: node.image ? "url" : "none", url: node.image ?? "" },
      provider: { mode: "business", branch_ids: [] },
      person: { name: "", type: "Person" },
      areas: [],
      page: { mode: "url", post_id: 0, url: node.url ?? "" },
      pricing: {
        model: node.offers ? "fixed" : "none",
        price: node.offers?.price ?? "",
        max: "",
        currency: node.offers?.priceCurrency ?? "USD",
      },
      placement: "own_page",
      post_ids: [],
    },
    page: { url: node.url ?? "", title: node.url ?? "" },
    warnings: [],
    options: { business: row.meta?.provider ?? "", branches: [] },
    node,
  };
}
