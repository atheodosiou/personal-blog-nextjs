import Image from "next/image";
import * as runtime from "react/jsx-runtime";
import { cache, type ComponentProps } from "react";
import { Callout } from "./callout";
import { MdxImage } from "./mdx-image";

const getMDXComponent = cache((code: string) => {
  const fn = new Function(code);
  return fn({ ...runtime }).default;
});

interface MdxProps {
  code: string;
  /** Article header path; its in-content copy is the LCP image and loads eagerly. */
  priorityImage?: string;
}

const normalize = (src?: unknown) =>
  typeof src === "string" ? `/${src.replace(/^\/+/, "")}` : undefined;

export function MDXContent({ code, priorityImage }: MdxProps) {
  const Component = getMDXComponent(code);
  const priority = normalize(priorityImage);
  const components = {
    Image,
    Callout,
    img: (props: ComponentProps<"img">) => (
      <MdxImage {...props} priority={Boolean(priority) && normalize(props.src) === priority} />
    ),
  };
  // Server-rendered MDX is cached by its source; it has no client component state.
  // eslint-disable-next-line react-hooks/static-components
  return <Component components={components} />;
}
