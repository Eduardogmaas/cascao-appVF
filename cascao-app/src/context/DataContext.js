import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Estado compartilhado do modo demonstração: DogWalkers, cães, passeios e avaliações.
// Fica salvo no navegador (localStorage via AsyncStorage), então sobrevive a recarregar a página.
// Tutor e DogWalker veem os mesmos dados: faça login como um, solicite um passeio,
// saia, entre como o outro e responda.

const STORAGE_KEY = '@cascao:data-v1';

export const ADICIONAL_EXCLUSIVIDADE = 15;

const SEED = {
  dogwalkers: [
    {
      id: '1', nome: 'Carlos Eduardo', notaMedia: 4.8, totalAvaliacoes: 12, distanciaKm: 1.2,
      areaAtuacao: 'Centro, Dois Vizinhos', precoBase: 30,
      experiencia: '3 anos cuidando de cães de todos os portes.',
    },
    {
      id: '2', nome: 'Marina Souza', notaMedia: 4.6, totalAvaliacoes: 8, distanciaKm: 2.5,
      areaAtuacao: 'Zona Norte', precoBase: 35,
      experiencia: 'Especialista em cães de grande porte e alta energia.',
    },
    {
      id: '3', nome: 'João Pedro', notaMedia: 5.0, totalAvaliacoes: 5, distanciaKm: 0.8,
      areaAtuacao: 'Centro', precoBase: 25,
      experiencia: 'Adestrador com foco em filhotes.',
    },
  ],
  dogs: [
    { id: 'd-1', tutorId: 't-1', nome: 'Toby', raca: 'Vira-lata', porte: 'Médio', idade: 3, nivelEnergia: 'Alto', restricoes: '' },
  ],
  walks: [
    {
      id: 'w-seed-1', tutorId: 't-1', tutorNome: 'Ana Paula Ramos',
      dogwalkerId: '1', dogwalkerNome: 'Carlos Eduardo',
      caoId: 'd-1', caoNome: 'Toby', caoPorte: 'Médio', caoEnergia: 'Alto', caoRestricoes: '',
      data: '2026-10-10', horaInicio: '09:00', duracao: 30, local: 'Praça Central',
      exclusividade: false, valor: 30, status: 'realizado',
      avaliacaoTutor: { nota: 5, comentario: 'Excelente, o Toby adorou!' },
      avaliacaoDogwalker: null,
    },
  ],
};

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [data, setData] = useState(SEED);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            setData(JSON.parse(raw));
          } catch {
            /* dados corrompidos: mantém o seed */
          }
        }
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const addDog = useCallback((tutorId, dog) => {
    const novo = { id: `d-${Date.now()}`, tutorId, ...dog };
    setData((p) => ({ ...p, dogs: [...p.dogs, novo] }));
    return novo;
  }, []);

  const removeDog = useCallback((dogId) => {
    setData((p) => ({ ...p, dogs: p.dogs.filter((d) => d.id !== dogId) }));
  }, []);

  // RF08 — tutor solicita um passeio
  const requestWalk = useCallback((tutor, form) => {
    const id = `w-${Date.now()}`;
    setData((p) => {
      const dw = p.dogwalkers.find((d) => d.id === form.dogwalkerId);
      const cao = p.dogs.find((d) => d.id === form.caoId);
      if (!dw || !cao) return p;
      const walk = {
        id,
        tutorId: tutor.id, tutorNome: tutor.nome,
        dogwalkerId: dw.id, dogwalkerNome: dw.nome,
        caoId: cao.id, caoNome: cao.nome, caoPorte: cao.porte,
        caoEnergia: cao.nivelEnergia, caoRestricoes: cao.restricoes,
        data: form.data, horaInicio: form.horaInicio, duracao: form.duracao,
        local: form.local, exclusividade: form.exclusividade, valor: form.valor,
        status: 'pendente', avaliacaoTutor: null, avaliacaoDogwalker: null,
      };
      return { ...p, walks: [walk, ...p.walks] };
    });
    return id;
  }, []);

  // pendente -> aceito / recusado; aceito -> em_andamento -> realizado; cancelado
  const setWalkStatus = useCallback((walkId, status) => {
    setData((p) => ({
      ...p,
      walks: p.walks.map((w) => (w.id === walkId ? { ...w, status } : w)),
    }));
  }, []);

  // RF12 — avaliação (RN02: só passeios realizados). autorTipo: 'tutor' | 'dogwalker'
  const submitReview = useCallback((walkId, autorTipo, { nota, comentario }) => {
    setData((p) => {
      const walk = p.walks.find((w) => w.id === walkId);
      if (!walk || walk.status !== 'realizado') return p;
      const campo = autorTipo === 'tutor' ? 'avaliacaoTutor' : 'avaliacaoDogwalker';
      if (walk[campo]) return p;

      const walks = p.walks.map((w) =>
        w.id === walkId ? { ...w, [campo]: { nota, comentario } } : w
      );

      // RN06 — nota do DogWalker = média de todas as avaliações recebidas
      let dogwalkers = p.dogwalkers;
      if (autorTipo === 'tutor') {
        dogwalkers = p.dogwalkers.map((d) => {
          if (d.id !== walk.dogwalkerId) return d;
          const total = d.totalAvaliacoes + 1;
          const media = (d.notaMedia * d.totalAvaliacoes + nota) / total;
          return { ...d, totalAvaliacoes: total, notaMedia: Math.round(media * 10) / 10 };
        });
      }
      return { ...p, walks, dogwalkers };
    });
  }, []);

  const resetData = useCallback(() => setData(SEED), []);

  const value = useMemo(
    () => ({ ...data, ready, addDog, removeDog, requestWalk, setWalkStatus, submitReview, resetData }),
    [data, ready, addDog, removeDog, requestWalk, setWalkStatus, submitReview, resetData]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData precisa ser usado dentro de um DataProvider');
  return ctx;
}
