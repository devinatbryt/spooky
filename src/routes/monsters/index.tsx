import { Title } from "@solidjs/meta";
import { getMonsters } from "../../catalog/api";
import { For, Errored, Loading, createMemo } from "solid-js";
import { useSubmissions, type RouteDefinition } from "@solidjs/router";
import { TextField } from "@kobalte/core/text-field";

// ===========================================================================
//  THE CATALOG STARTS HERE — Keegan & Grant.
//
//  Delete this placeholder. Read SPEC.md → "The Catalog" for what to build,
//  src/example/ for the Effect ↔ Solid shape, KOBALTE.md for components.
// ===========================================================================

// export const route = {
//   preload: () => {
//     void getMonsters();
//   },
// } satisfies RouteDefinition;

export default function CatalogPage() {
  const catalog = createMemo(() => {
    return getMonsters();
  });

  return (
    <main class="mx-auto max-w-5xl p-6 pb-40">
      <Title>Catalog · Monster Adoption Agency</Title>
      <div class="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface-2 p-4 mb-4">
        <form
          class="w-full"
          name="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const searchParams = data.get("search-input") || "";
            console.log(data.entries(), "data");
            if (typeof searchParams === "string") {
              const payload = {
                name: searchParams,
              };
              const res = getMonsters(payload);
              res.then((result) => console.log(result));
            }
          }}
        >
          <TextField class="flex-1">
            <TextField.Label class="text-sm font-medium text-muted">
              Search
            </TextField.Label>
            <TextField.Input
              name="search-input"
              type="search"
              placeholder="Name, species, status…"
              class="w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface-2"
            />
          </TextField>
        </form>
      </div>

      <section class="rounded-xl border border-line p-10 text-center">
        <Errored fallback={(error, reset) => <section>Retry</section>}>
          <Loading
            fallback={
              <div class="grid grid-cols-4 gap-4">
                <div class="skeleton h-28" />
                <div class="skeleton h-28" />
                <div class="skeleton h-28" />
                <div class="skeleton h-28" />
              </div>
            }
          >
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <For each={catalog().monsters}>
                {(monster) => (
                  <a
                    href={`/monsters/${monster.id}`}
                    class="rounded-xl border border-line bg-surface-2 p-4 transition hover:border-accent"
                  >
                    <p class="text-5xl">{monster.emoji}</p>
                    <h2 class="mt-3 font-semibold">{monster.name}</h2>
                    <div class="flex gap-2 justify-center mb-2">
                      <p class="text-sm text-muted">{monster.species}</p>
                      <p class="text-sm text-muted">{monster.age} yrs</p>
                    </div>
                    <p
                      class={
                        monster.status === "available"
                          ? "rounded-full bg-ghost/15 px-2 py-0.5 text-xs font-medium "
                          : "rounded-full bg-moon/15 px-2 py-0.5 text-xs font-medium text-moon"
                      }
                    >
                      {monster.status}
                    </p>
                  </a>
                )}
              </For>
            </div>
          </Loading>
        </Errored>
      </section>
    </main>
  );
}
