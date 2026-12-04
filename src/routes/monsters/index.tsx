import { Title } from "@solidjs/meta";
import { getMonsters } from "../../catalog/api";
import { For, Errored, Loading, createMemo } from "solid-js";
import { useSubmissions, type RouteDefinition } from "@solidjs/router";
import { TextField } from "@kobalte/core/text-field";
import { Select } from "@kobalte/core/select";
import { Pagination } from "@kobalte/core/pagination";
import { Tabs } from "@kobalte/core/tabs";
import { useSearchParams } from "@solidjs/router";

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
  const [filters, setFilters] = useSearchParams();

  const catalog = createMemo(() => {
    if (Object.keys(filters).length === 0) return getMonsters();

    const payload = {};
    for (const [key, val] of Object.entries(filters)) {
      if (val) {
        Object.assign(payload, { [key]: val });
      }
    }

    return getMonsters(payload);
  });

  return (
    <main class="mx-auto max-w-5xl p-6 pb-40">
      <Title>Catalog · Monster Adoption Agency</Title>
      <div class="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface-2 p-4 mb-4">
        <form class="w-full" name="search-form">
          <TextField
            class="flex-1"
            onChange={(value) => setFilters({ name: value })}
          >
            <TextField.Label class="text-sm font-medium text-muted">
              Search
            </TextField.Label>
            <TextField.Input
              name="search-input"
              type="search"
              placeholder="Name"
              class="w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface-2"
            />
          </TextField>
          <Select
            name="species-select"
            placeholder="Species"
            class="mt-2 w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface-2"
            optionValue="value"
            optionTextValue="textValue"
            onChange={(value) => {
              setFilters({ species: value?.value });
            }}
            options={[
              { value: "vampire", textValue: "Vampire" },
              { value: "werewolf", textValue: "Werewolf" },
              { value: "ghost", textValue: "Ghost" },
              { value: "zombie", textValue: "Zombie" },
              { value: "witch", textValue: "Witch" },
              { value: "mummy", textValue: "Mummy" },
            ]}
            itemComponent={(props) => (
              <Select.Item
                item={props.item}
                class="cursor-pointer px-2 py-1 text-sm text-white hover:bg-accent"
              >
                <Select.ItemLabel>{props.item.textValue}</Select.ItemLabel>
                {/* checkmark */}
                <Select.ItemIndicator class="ml-auto">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </Select.ItemIndicator>
              </Select.Item>
            )}
          >
            <Select.Trigger class="w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface-2">
              <Select.Value>
                {(state) => {
                  return state.selectedOption().textValue;
                }}
              </Select.Value>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content class="z-50 mt-1 w-full rounded-md border border-line bg-surface-2 text-sm text-white">
                <Select.Listbox />
              </Select.Content>
            </Select.Portal>
          </Select>
          <Tabs
            class="mt-4 flex flex-wrap gap-2"
            defaultValue="all"
            onChange={(value) => {
              if (
                value !== "all" &&
                value !== "available" &&
                value !== "adopted"
              ) {
                console.error("Invalid tab value:", value);
                return;
              }

              setFilters({ status: value });
            }}
          >
            <Tabs.List class="flex gap-2">
              <Tabs.Trigger
                value="all"
                class="rounded-full border border-line bg-surface-1 px-3 py-1 text-sm font-medium text-white data-[selected]:bg-accent data-[selected]:text-black"
              >
                All
              </Tabs.Trigger>
              <Tabs.Trigger
                value="available"
                class="rounded-full border border-line bg-surface-1 px-3 py-1 text-sm font-medium text-white data-[selected]:bg-accent data-[selected]:text-black"
              >
                Available
              </Tabs.Trigger>
              <Tabs.Trigger
                value="adopted"
                class="rounded-full border border-line bg-surface-1 px-3 py-1 text-sm font-medium text-white data-[selected]:bg-accent data-[selected]:text-black"
              >
                Adopted
              </Tabs.Trigger>
            </Tabs.List>
          </Tabs>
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
          <Pagination
            class="mt-6 flex justify-center gap-2 [&>ul]:flex [&>ul]:gap-1 "
            onPageChange={(page) => {
              setFilters({ page: String(page) });
            }}
            itemComponent={(props) => (
              <Pagination.Item
                page={props.page}
                class="rounded-full border border-line bg-surface-1 px-3 py-1 text-sm font-medium text-white data-current:bg-accent data-selected:text-black"
              >
                {props.page}
              </Pagination.Item>
            )}
            count={catalog().pages}
          >
            <Pagination.Previous />
            <Pagination.Items />
            <Pagination.Next />
          </Pagination>
        </Errored>
      </section>
    </main>
  );
}
