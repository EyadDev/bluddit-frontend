import editIcon from '../assets/edit.png'
import deleteIcon from '../assets/delete.png'
import clankerIcon from '../assets/clanker.png'

export default function ContentActionButtons({
  itemType,
  canEdit = false,
  canDelete = false,
  onEdit,
  onDelete,
  isDeleting = false,
  showClanker = false,
  onSummary,
  isSummarizing = false,
}) {
  function stopCardNavigation(event) {
    event.stopPropagation()
  }

  return (
    <div className="content-action-buttons" role="group" aria-label={`${itemType} actions`}>
      {canEdit && (
        <button
          className="interactable content-action-buttons__button"
          type="button"
          aria-label={`Edit ${itemType}`}
          title={`Edit ${itemType}`}
          onClick={(event) => {
            stopCardNavigation(event)
            onEdit?.()
          }}
        >
          <img src={editIcon} alt="" />
        </button>
      )}
      {canDelete && (
        <button
          className="interactable content-action-buttons__button"
          type="button"
          disabled={isDeleting}
          aria-label={`Delete ${itemType}`}
          title={`Delete ${itemType}`}
          onClick={(event) => {
            stopCardNavigation(event)
            onDelete?.()
          }}
        >
          <img src={deleteIcon} alt="" />
        </button>
      )}
      {showClanker && (
        <button
          className="interactable content-action-buttons__button"
          type="button"
          aria-label="Ask Clanker"
          title="Ask Clanker"
          disabled={isSummarizing}
          onClick={(event) => {
            stopCardNavigation(event)
            onSummary?.()
          }}
        >
          <img src={clankerIcon} alt="" />
        </button>
      )}
    </div>
  )
}
