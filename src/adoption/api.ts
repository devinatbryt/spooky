import { formAction } from '@solidjs/router';
import { runServer } from '../server/runtime';
import { AdoptionDesk } from './layer';

export const adoptMonster = formAction(async (formData: FormData) => {
    'use server';
    return runServer(AdoptionDesk.use((adoptionDesk) => adoptionDesk.apply(formData)))
})