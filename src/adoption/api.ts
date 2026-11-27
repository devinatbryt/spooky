import { formAction, revalidate } from '@solidjs/router';
import { runServer } from '../server/runtime';
import { AdoptionDesk } from './layer';
import { getMonster } from '../server/api';

export const adoptMonster = formAction(async (formData: FormData) => {
    'use server';
    return runServer(AdoptionDesk.use((adoptionDesk) => adoptionDesk.apply(formData))).finally(() => {
        revalidate(getMonster.keyFor(formData.get("id") as string))
    })
})