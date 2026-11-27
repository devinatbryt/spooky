import { Title } from '@solidjs/meta';
import { revalidate, useParams, useSubmissions } from '@solidjs/router';
import { RadioGroup } from '@kobalte/core/radio-group';
import { Checkbox } from '@kobalte/core/checkbox';
import { TextField } from '@kobalte/core/text-field';
import { Button } from '@kobalte/core/button';
import { Dialog } from '@kobalte/core/dialog';
import { createEffect, createMemo, createSignal, For, Match, Show, Switch } from 'solid-js';
import { HOUSING_LABELS } from '../../shared/monster';
import { Record as Rec } from 'effect';
import { adoptMonster } from '../../adoption/api';
import { isTagged } from '../../shared/errors';
import { showToast } from '../../components/toast';
import { getMonster } from '../../server/api';

// ===========================================================================
//  THE ADOPTION DESK STARTS HERE — Devin & Gabriel.
//
//  Delete this placeholder. Read SPEC.md → "The Adoption Desk" for what to
//  build, src/example/ for the Effect ↔ Solid shape, KOBALTE.md for components.
// ===========================================================================

export default function AdoptPage() {
  const params = useParams<{ monsterId: string }>();
  const monster = createMemo(() => getMonster(params.monsterId))
  const submissions = useSubmissions(adoptMonster)
  const latest = createMemo(() => submissions?.at(-1))
  const [open, setOpen] = createSignal(false)

  const adoptionStatus = createMemo(() => monster()?.status)

  createEffect(adoptionStatus, (status) => {
    console.log(status)
  })

  const fieldError = (field: string) => {
    const error = latest()?.error;
    return isTagged(error, 'InvalidApplication') && error.field === field ? error.message : undefined;
  };

  const adopt = adoptMonster.onSettled((submission) => {
    const error = submission.error;
    if (error && !isTagged(error, "InvalidApplication")) {
      if (isTagged(error, 'ApplicationRejected')) {
        return showToast({
          title: "Rejected application",
          description: error.message,
          tone: "error"
        })
      }

      if (isTagged(error, 'AlreadyAdopted')) {
        revalidate()
        return showToast({
          title: "Already adopted",
          description: error.message,
          tone: "error"
        })
      }

      if (isTagged(error, "MonsterNotFound")) {
        return showToast({
          title: "Monster not found",
          description: error.message,
          tone: "error"
        })
      }

      if (isTagged(error, "ChaosRejected")) {
        return showToast({
          title: "Random failure",
          description: error.message,
          tone: "error"
        })
      }

      if (isTagged(error, "BackgroundCheckFlaked")) {
        return showToast({
          title: "Something went wrong",
          tone: "error"
        })
      }

      return showToast({
        title: "Something went wrong",
        tone: "error"
      })
    }

    if (submission.result) {
      return showToast({
        title: `You've adopted ${submission.result.name}`,
        tone: "success"
      })
    }
  })

  return (
    <main class="mx-auto max-w-3xl p-6 pb-40">
      <Title>Adopt · Monster Adoption Agency</Title>
      <Switch>
        <Match when={adoptionStatus() === "available"}>
          <section class="p-10">
            <form id="adoptionForm" action={adopt} method="post" enctype="multipart/form-data" class="group space-y-5 rounded-xl border border-line bg-surface-2 p-6">
              <input name="monster_id" value={params.monsterId} type="hidden" />
              <TextField required name="name" class="flex flex-col gap-1.5" validationState={fieldError("name") ? "invalid" : "valid"}>
                <TextField.Label class="text-sm font-medium">Your name</TextField.Label>
                <TextField.Input class="rounded-lg border border-line bg-surface px-3 py-2 outline-none focus:border-accent data-invalid:border-blood" />
                <TextField.ErrorMessage class="text-sm text-blood">{fieldError('name')}</TextField.ErrorMessage>
              </TextField>
              <RadioGroup name="housing" required class="flex flex-col gap-4" validationState={fieldError("housing") ? "invalid" : "valid"}>
                <RadioGroup.Label class="text-sm font-medium">What kind of housing do you live in?</RadioGroup.Label>
                <div class="flex gap-2">
                  <For each={Rec.keys(HOUSING_LABELS)}>
                    {(value) => (
                      <RadioGroup.Item value={value} class="group/item">
                        <RadioGroup.ItemInput class="peer" />
                        <RadioGroup.ItemLabel class="cursor-pointer rounded-lg border border-line px-4 py-2 capitalize group-data-checked/item:border-accent group-data-checked/item:bg-accent/15 peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                          {HOUSING_LABELS[value]}
                        </RadioGroup.ItemLabel>
                      </RadioGroup.Item>
                    )}
                  </For>
                </div>
                <RadioGroup.ErrorMessage class="text-sm text-blood">{fieldError('housing')}</RadioGroup.ErrorMessage>
              </RadioGroup>
              <Checkbox name="keeps_garlic" required={false} validationState={fieldError("keeps_garlic") ? "invalid" : "valid"}>
                <div class="flex items-center gap-2">
                  <Checkbox.Input />

                  <Checkbox.Control class="grid size-5 place-items-center rounded border border-line data-checked:border-accent data-checked:bg-accent text-surface">
                    <Checkbox.Indicator>
                      <svg class="fill-white w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z" /></svg>
                    </Checkbox.Indicator>
                  </Checkbox.Control>
                  <Checkbox.Label class="text-sm font-medium">
                    Keeps garlic?
                  </Checkbox.Label>
                </div>
                <Checkbox.ErrorMessage class="text-sm text-blood mt-2">{fieldError('keeps_garlic')}</Checkbox.ErrorMessage>
              </Checkbox>
              <Checkbox name="accepts_being_haunted" validationState={fieldError("accepts_being_haunted") ? "invalid" : "valid"}>
                <div class="flex items-center gap-2">
                  <Checkbox.Input />

                  <Checkbox.Control class="grid size-5 place-items-center rounded border border-line data-checked:border-accent data-checked:bg-accent text-surface">
                    <Checkbox.Indicator>
                      <svg class="fill-white w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z" /></svg>
                    </Checkbox.Indicator>
                  </Checkbox.Control>
                  <Checkbox.Label class="text-sm font-medium">
                    You may be haunted, do you accept?
                  </Checkbox.Label>
                </div>

                <Checkbox.ErrorMessage class="text-sm text-blood mt-2">{fieldError('accepts_being_haunted')}</Checkbox.ErrorMessage>
              </Checkbox>
              <Dialog open={open()} onOpenChange={setOpen}>
                <Dialog.Trigger class="rounded-lg bg-accent px-4 py-2 font-semibold text-surface group-aria-busy:pointer-events-none group-aria-busy:opacity-60 hover:brightness-110 disabled:opacity-50 cursor-pointer disabled:cursor-default">
                  <span class="group-aria-busy:hidden">Adopt {monster().name}</span>
                  <span class="hidden group-aria-busy:inline">Adopting...</span>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
                  <Dialog.Content class="fixed top-1/2 left-1/2 z-50 w-[min(28rem,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface-2 p-6 shadow-2xl">
                    <Dialog.Title class="mt-4 font-display text-2xl tracking-wide text-accent font-bold">Adopt {monster().name}?</Dialog.Title>
                    <Dialog.Description class="mx-auto mt-2 max-w-xl text-muted">Are you sure you want to adopt, adopting is permanent?</Dialog.Description>
                    <div class="flex gap-2 mt-10 justify-end">
                      <Dialog.CloseButton class="rounded-lg border border-line px-4 py-2 text-muted hover:text-white">Cancel</Dialog.CloseButton>
                      <Button onClick={() => setOpen(false)} form="adoptionForm" type="submit" class="rounded-lg bg-accent px-4 py-2 font-semibold text-surface hover:brightness-110 disabled:opacity-50">
                        Confirm
                      </Button>
                    </div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog>
              <Show when={fieldError("form")}>
                <p class="text-sm text-blood">{fieldError("form")}</p>
              </Show>
            </form>
          </section>
        </Match>
        <Match when={adoptionStatus() === "adopted"}>
          <div>
            Adopted
          </div>
        </Match>
      </Switch>

    </main >
  );
}
