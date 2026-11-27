import { query } from '@solidjs/router';
import { runServer } from '../server/runtime';
import { MonsterRepo } from './monster-repo';

export const getMonster = query(async (id: string) => {
    'use server';
    return runServer(MonsterRepo.use((repo) => repo.get(id)))
}, "getMonster")