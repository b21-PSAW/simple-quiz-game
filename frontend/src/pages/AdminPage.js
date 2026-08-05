import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  TOKEN_KEY,
  getAdminQuestions,
  patchQuestionActive,
  deleteAdminQuestions,
  getApiErrorMessage,
} from '../api/api'
import AdminPagination from '../components/admin/AdminPagination'
import AdminBulkImport from '../components/admin/AdminBulkImport'
import QuestionActiveToggle from '../components/admin/QuestionActiveToggle'
import QuestionEditModal from '../components/admin/QuestionEditModal'
import AdminConfirmDialog from '../components/admin/AdminConfirmDialog'
import '../styles/admin-page.css'

function AdminPage({ onStatusChange }) {
  const token = localStorage.getItem(TOKEN_KEY) || ''

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [listData, setListData] = useState(null)
  const [listError, setListError] = useState(null)
  const [loadingList, setLoadingList] = useState(false)
  const [togglingId, setTogglingId] = useState(null)
  /** null | 'add' | question document */
  const [questionModal, setQuestionModal] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [bulkSelectionMode, setBulkSelectionMode] = useState(false)
  /** Delete confirmation: native dialog replaced by AdminConfirmDialog */
  const [deleteConfirm, setDeleteConfirm] = useState(null) // null | { mode: 'bulk' } | { mode: 'single', question }
  const headerSelectRef = useRef(null)

  const refreshList = useCallback(async () => {
    setListError(null)
    setLoadingList(true)
    try {
      const data = await getAdminQuestions(token, { page, pageSize })
      setListData(data)
    } catch (e) {
      setListData(null)
      setListError(getApiErrorMessage(e, 'Could not load the question list.'))
    } finally {
      setLoadingList(false)
    }
  }, [token, page, pageSize])

  useEffect(() => {
    refreshList()
  }, [refreshList])

  const handlePageSizeChange = useCallback((nextPageSize) => {
    setPageSize(nextPageSize)
    setPage(1)
  }, [])

  const toggleSelect = useCallback((id) => {
    const s = String(id)
    setSelectedIds((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedIds([])
  }, [])

  const exitBulkSelectionMode = useCallback(() => {
    setBulkSelectionMode(false)
    setSelectedIds([])
  }, [])

  const enterBulkSelectionMode = useCallback(() => {
    setSelectedIds([])
    setBulkSelectionMode(true)
  }, [])

  const pageIds = useMemo(
    () => listData?.items?.map((q) => String(q._id)) ?? [],
    [listData?.items]
  )
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))
  const somePageSelected = pageIds.some((id) => selectedIds.includes(id))

  const tableActionsLocked = bulkDeleting || togglingId != null || deletingId != null

  useEffect(() => {
    const el = headerSelectRef.current
    if (el) {
      el.indeterminate = somePageSelected && !allPageSelected
    }
  }, [somePageSelected, allPageSelected, bulkSelectionMode])

  const toggleSelectAllOnPage = useCallback(() => {
    setSelectedIds((prev) => {
      if (pageIds.length === 0) return prev
      const all = pageIds.every((id) => prev.includes(id))
      if (all) return prev.filter((id) => !pageIds.includes(id))
      return [...new Set([...prev, ...pageIds])]
    })
  }, [pageIds])

  const promptBulkDelete = () => {
    if (selectedIds.length === 0) return
    setDeleteConfirm({ mode: 'bulk' })
  }

  const promptSingleDelete = (question) => {
    setDeleteConfirm({ mode: 'single', question })
  }

  const cancelDeleteConfirm = () => {
    if (bulkDeleting || deletingId) return
    setDeleteConfirm(null)
  }

  const executeDeleteConfirm = async () => {
    if (!deleteConfirm) return
    const dc = deleteConfirm
    setListError(null)
    try {
      if (dc.mode === 'bulk') {
        const count = selectedIds.length
        setBulkDeleting(true)
        await deleteAdminQuestions(token, [...selectedIds])
        exitBulkSelectionMode()
        await refreshList()
        onStatusChange?.({
          type: 'success',
          text:
            count === 1
              ? 'Question deleted successfully.'
              : `${count} questions deleted successfully.`,
        })
      } else {
        const id = String(dc.question._id)
        setDeletingId(id)
        await deleteAdminQuestions(token, [id])
        setSelectedIds((prev) => prev.filter((x) => x !== id))
        await refreshList()
        onStatusChange?.({ type: 'success', text: 'Question deleted successfully.' })
      }
    } catch (e) {
      setListError(
        getApiErrorMessage(
          e,
          dc.mode === 'bulk'
            ? 'Could not delete selected questions.'
            : 'Could not delete the question.'
        )
      )
    } finally {
      setBulkDeleting(false)
      setDeletingId(null)
      setDeleteConfirm(null)
    }
  }

  const handleToggleActive = async (question) => {
    setTogglingId(question._id)
    setListError(null)
    try {
      await patchQuestionActive(token, question._id, !question.active)
      await refreshList()
      onStatusChange?.({ type: 'success', text: 'Question status updated.' })
    } catch (e) {
      setListError(getApiErrorMessage(e, 'Could not update question status.'))
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <section className="page-content admin-page">
      <AdminConfirmDialog
        open={deleteConfirm != null}
        title={deleteConfirm?.mode === 'bulk' ? 'Delete selected questions' : 'Delete question'}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        busy={bulkDeleting || deletingId != null}
        onCancel={cancelDeleteConfirm}
        onConfirm={executeDeleteConfirm}
      >
        <p>
          {deleteConfirm?.mode === 'bulk'
            ? `Delete ${selectedIds.length} question${selectedIds.length === 1 ? '' : 's'} permanently? This cannot be undone.`
            : 'Delete this question permanently? This cannot be undone.'}
        </p>
      </AdminConfirmDialog>
      <QuestionEditModal
        open={questionModal != null}
        mode={questionModal === 'add' ? 'add' : 'edit'}
        question={questionModal !== null && questionModal !== 'add' ? questionModal : null}
        token={token}
        onClose={() => setQuestionModal(null)}
        onSaved={(kind) => {
          if (kind === 'add') {
            onStatusChange?.({ type: 'success', text: 'Question added successfully.' })
          } else if (kind === 'edit') {
            onStatusChange?.({ type: 'success', text: 'Question updated successfully.' })
          }
          refreshList()
        }}
      />
      <div className="admin-page-inner">
        <AdminBulkImport
          token={token}
          onImported={(data) => {
            refreshList()
            const n = data?.insertedCount
            const text =
              typeof n === 'number'
                ? `${n} question${n === 1 ? '' : 's'} imported successfully.`
                : 'Questions imported successfully.'
            onStatusChange?.({ type: 'success', text })
          }}
        />

        <article className="admin-card">
          <div className="admin-card-heading">
            <h2 className="admin-card-title">Questions</h2>
            <div className="admin-card-actions admin-card-actions--inline">
              {bulkSelectionMode ? (
                <>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => setQuestionModal('add')}
                    disabled={bulkDeleting || loadingList}
                  >
                    Add question
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    onClick={exitBulkSelectionMode}
                    disabled={bulkDeleting}
                  >
                    Cancel bulk delete
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => setQuestionModal('add')}
                    disabled={bulkDeleting || loadingList}
                  >
                    Add question
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    onClick={enterBulkSelectionMode}
                    disabled={
                      bulkDeleting ||
                      loadingList ||
                      !listData?.items?.length
                    }
                    title={
                      !listData?.items?.length
                        ? 'Add questions before bulk delete'
                        : undefined
                    }
                  >
                    Bulk delete
                  </button>
                </>
              )}
            </div>
          </div>
          {listError && <p className="admin-alert admin-alert-error">{listError}</p>}
          {listData && (
            <div className="admin-table-wrap admin-table-shell">
              <table className="admin-table">
                <thead>
                  <tr>
                    {bulkSelectionMode && (
                      <th className="admin-th-select" scope="col">
                        {listData.items.length > 0 ? (
                          <label className="admin-checkbox-label">
                            <input
                              ref={headerSelectRef}
                              type="checkbox"
                              className="admin-row-checkbox"
                              checked={allPageSelected}
                              onChange={toggleSelectAllOnPage}
                              disabled={tableActionsLocked}
                              aria-label="Select all questions on this page"
                            />
                          </label>
                        ) : (
                          <span className="admin-th-select-label" />
                        )}
                      </th>
                    )}
                    <th className="admin-th-narrow admin-col-num">ID</th>
                    <th>Question</th>
                    <th className="admin-th-narrow">Status</th>
                    <th className="admin-th-toggle">Active</th>
                    <th className="admin-th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listData.items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={bulkSelectionMode ? 6 : 5}
                        className="admin-empty"
                      >
                        No questions yet.
                      </td>
                    </tr>
                  ) : (
                    listData.items.map((q, index) => {
                      const qid = String(q._id)
                      return (
                      <tr key={q._id}>
                        {bulkSelectionMode && (
                          <td className="admin-td-select">
                            <label className="admin-checkbox-label">
                              <input
                                type="checkbox"
                                className="admin-row-checkbox"
                                checked={selectedIds.includes(qid)}
                                onChange={() => toggleSelect(q._id)}
                                disabled={tableActionsLocked}
                                aria-label={`Select question ${(page - 1) * pageSize + index + 1}`}
                              />
                            </label>
                          </td>
                        )}
                        <td className="admin-row-num admin-col-num">{(page - 1) * pageSize + index + 1}</td>
                        <td className="admin-q-text">{q.questionText}</td>
                        <td>
                          <span className={q.active ? 'admin-badge admin-badge-on' : 'admin-badge'}>
                            {q.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <QuestionActiveToggle
                            question={q}
                            disabled={
                              String(togglingId) === String(q._id) || bulkDeleting
                            }
                            onToggle={handleToggleActive}
                          />
                        </td>
                        <td className="admin-td-actions">
                          <div className="admin-table-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn-sm"
                              onClick={() => setQuestionModal(q)}
                              disabled={deletingId != null || bulkDeleting}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-sm admin-btn-danger"
                  onClick={() => promptSingleDelete(q)}
                              disabled={
                                String(deletingId) === String(q._id) ||
                                togglingId != null ||
                                bulkDeleting
                              }
                            >
                              {String(deletingId) === String(q._id) ? '…' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
          {listData && bulkSelectionMode && selectedIds.length > 0 && (
            <div className="admin-bulk-delete-bar">
              <span className="admin-bulk-delete-count">
                {selectedIds.length} question{selectedIds.length === 1 ? '' : 's'} selected
              </span>
              <div className="admin-bulk-delete-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={clearSelection}
                  disabled={bulkDeleting}
                >
                  Clear selection
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-danger"
                  onClick={promptBulkDelete}
                  disabled={bulkDeleting}
                >
                  {bulkDeleting ? 'Deleting…' : `Delete ${selectedIds.length} question(s)`}
                </button>
              </div>
            </div>
          )}
          <AdminPagination
            className="admin-pagination-bar--footer"
            page={page}
            pageSize={pageSize}
            loading={loadingList}
            pagination={listData?.pagination ?? null}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </article>
      </div>
    </section>
  )
}

export default AdminPage
