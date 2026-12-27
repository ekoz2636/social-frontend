export interface DialogState {
  isSearchOpen: boolean;
  /** null if nothing has been searched for */
  searchText: string | null;
  selectedIds: number[];
}

export type DialogAction =
  | { type: 'searchOpened' }
  | { type: 'searchClosed' }
  | { type: 'searched'; text: string }
  | { type: 'messageToggled'; id: number }
  | { type: 'selectionCleared' };

export type DialogMode = 'default' | 'search' | 'manage';

export const INITIAL_STATE: DialogState = {
  isSearchOpen: false,
  searchText: null,
  selectedIds: [],
};

/** The selection covers the search, so when it is cleared the previous mode comes back by itself. */
export function getMode({ isSearchOpen, selectedIds }: DialogState): DialogMode {
  if (selectedIds.length > 0) {
    return 'manage';
  }

  return isSearchOpen ? 'search' : 'default';
}

function toggle(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function dialogReducer(state: DialogState, action: DialogAction): DialogState {
  switch (action.type) {
    case 'searchOpened':
      return { ...state, isSearchOpen: true };
    case 'searchClosed':
      return INITIAL_STATE;
    case 'searched':
      return { isSearchOpen: true, searchText: action.text, selectedIds: [] };
    case 'messageToggled':
      return { ...state, selectedIds: toggle(state.selectedIds, action.id) };
    case 'selectionCleared':
      return { ...state, selectedIds: [] };
  }
}
