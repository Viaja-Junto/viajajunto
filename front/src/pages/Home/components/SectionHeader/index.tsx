interface SectionHeaderProps {
  id: string;
  title: string;
  description: string;
}

function SectionHeader({ id, title, description }: SectionHeaderProps) {
  return (
    <header className="mb-lg">
      <h2 id={id} className="m-0 type-headline-md">
        {title}
      </h2>
      <p className="mt-1 mb-0 text-on-surface-muted type-body">{description}</p>
    </header>
  );
}

export default SectionHeader;
