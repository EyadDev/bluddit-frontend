export default function ThreadLine({ horizontal, vertical }) {
  return (
    <span className="thread-line" aria-hidden="true">
      {vertical && <span className="thread-line__vertical" />}
      {horizontal && <span className="thread-line__horizontal" />}
    </span>
  )
}
