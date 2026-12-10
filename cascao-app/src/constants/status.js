import { colors } from './theme';

export const STATUS_LABEL = {
  pendente: 'Aguardando resposta',
  aceito: 'Confirmado',
  em_andamento: 'Em andamento',
  realizado: 'Realizado',
  recusado: 'Recusado',
  cancelado: 'Cancelado',
};

export const STATUS_COLOR = {
  pendente: colors.warning,
  aceito: colors.secondary,
  em_andamento: colors.primary,
  realizado: colors.secondary,
  recusado: colors.danger,
  cancelado: colors.danger,
};
