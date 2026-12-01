import { Children, cloneElement, isValidElement } from "react";

import { type ToggleButtonGroupProps } from "@mui/material";

import { StyledGroup, type StyledProps } from "./GeneralButtonGroup.styles";

export type GeneralButtonGroupShape = "pill" | "square";
export type GeneralButtonGroupSize = "md" | "sm" | "xs";

export interface GeneralButtonGroupProps extends ToggleButtonGroupProps {
  shape?: GeneralButtonGroupShape;
  /**
   * `md` (default): 38px buttons — header / page toolbars.
   * `sm`: 32px buttons — popovers, scope rows.
   * `xs`: 30px buttons — page toolbars that sit next to `FilterButton` etc.
   */
  density?: GeneralButtonGroupSize;
}

export { GeneralButtonGroupItem } from "./GeneralButtonGroup.styles";

function GeneralButtonGroup({
  shape = "square",
  density = "md",
  children,
  ...rest
}: GeneralButtonGroupProps) {
  const decorated = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    return cloneElement(child as React.ReactElement<StyledProps>, {
      shape: (child.props as StyledProps).shape ?? shape,
      density: (child.props as StyledProps).density ?? density,
    });
  });

  return (
    <StyledGroup shape={shape} density={density} {...rest}>
      {decorated}
    </StyledGroup>
  );
}

export default GeneralButtonGroup;
