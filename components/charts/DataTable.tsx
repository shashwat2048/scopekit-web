import type { ReactNode } from "react";

export type Column = { label: string; number?: boolean; wide?: boolean };

type DataTableProps = { caption: string; columns: Column[]; rows: ReactNode[][] };

/** The table twin of a chart. The first cell of each row is its header. It scrolls inside its own box. */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div className="chart-table" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label} scope="col" data-number={column.number || undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row}>
              {cells.map((cell, at) => {
                const Cell = at === 0 ? "th" : "td";
                return (
                  <Cell
                    key={columns[at].label}
                    scope={at === 0 ? "row" : undefined}
                    data-number={columns[at].number || undefined}
                    className={columns[at].wide ? "min-w-44" : undefined}
                  >
                    {cell}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
