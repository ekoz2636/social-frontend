/** React moves the element to the head of the document. */
export function PageTitle({ title }: { title: string }) {
  return <title>{`${title} | Social`}</title>;
}
