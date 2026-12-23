import { useState } from 'react';

// Splits rows into pages and never leaves you on a page that no longer exists.
function usePaging(rows) {
  const [wanted, setPage] = useState(1);
  const [per, setPer] = useState(10);
  const page = Math.min(wanted, Math.max(1, Math.ceil(rows.length / per)));
  return {
    rows: rows.slice((page - 1) * per, page * per),
    setPage,
    pager: { total: rows.length, page, per, onPage: setPage, onPer: (n) => { setPer(n); setPage(1); } },
  };
}

export default usePaging;
