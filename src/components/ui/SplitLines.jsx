/* A heading split into masked lines. Each line rises into view on scroll
   (the animation is set up once in pages/Home.jsx for every [data-lines] element). */
export default function SplitLines({ lines, as: Tag = 'h2', className = '', id }) {
  return (
    <Tag className={className} id={id} data-lines="">
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
