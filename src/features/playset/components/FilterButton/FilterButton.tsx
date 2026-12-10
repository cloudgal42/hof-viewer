import type { ChangeEventHandler, ReactNode } from "react";
import { Badge, ToggleButton } from "react-bootstrap";

export const FilterButton = (
  { id, name, value, checked, count, onChange, children }: {
    id: string;
    name: string;
    children: ReactNode;
    count: number | undefined;
    value: string;
    checked: boolean;
    onChange: ChangeEventHandler<HTMLInputElement>;
  },
) => (
  <ToggleButton
    size="sm"
    variant="outline-primary"
    type="checkbox"
    name={name}
    id={id}
    value={value}
    checked={checked}
    onChange={onChange}
  >
    {children}
    <Badge className="bg-secondary-subtle text-secondary-emphasis ms-1">
      {count ?? "-"}
    </Badge>
  </ToggleButton>
);
