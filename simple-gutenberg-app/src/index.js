import {
	useSelect,
	useDispatch
} from '@wordpress/data';
import { store as coreDataStore } from '@wordpress/core-data';
import { store as noticesStore } from '@wordpress/notices';
import { decodeEntities } from '@wordpress/html-entities';
import {
	SearchControl,
	Spinner,
	Button,
	TextControl,
	Modal,
	SnackbarList
} from '@wordpress/components';
import {
	useState,
	render
} from '@wordpress/element';

function SimpleApp() {
	const [searchTerm, setSearchTerm] = useState('');

	const { pages, hasResolved } = useSelect(select => {
		const query = {};
		if (searchTerm) {
			query.search = searchTerm;
		}

		const selectorArgs = ['postType', 'page', query];
		return {
			pages: select(coreDataStore).getEntityRecords(...selectorArgs),
			hasResolved: select(coreDataStore).hasFinishedResolution('getEntityRecords', selectorArgs),
		};
	}, [searchTerm]);

	return (
		<div>
			<div className="list-controls">
				<SearchControl
					onChange={setSearchTerm}
					value={searchTerm}
				/>
				<CreatePageButton />
			</div>

			<PagesList
				hasResolved={hasResolved}
				pages={pages}
			/>

			<Notifications />
		</div>
	)
}

function PageEditButton({ pageId }) {
	const [isOpen, setOpen] = useState(false);
	const openModal = () => setOpen(true);
	const closeModal = () => setOpen(false);
	return (
		<>
			<Button
				onClick={openModal}
				variant="primary"
			>
				Edit
			</Button>

			{isOpen && (
				<Modal onRequestClose={closeModal} title="Edit page">
					<EditPageForm
						pageId={pageId}
						onCancel={closeModal}
						onSaveFinished={closeModal}
					/>
				</Modal>
			)}
		</>
	)
}

const DeletePageButton = ({ pageId }) => {
	const { deleteEntityRecord } = useDispatch(coreDataStore);
	const { createSuccessNotice, createErrorNotice } = useDispatch(noticesStore);
	const { getLastEntityDeleteError } = useSelect(coreDataStore);

	const handleDelete = async () => {
		const success = await deleteEntityRecord('postType', 'page', pageId);
		if (success) {
			createSuccessNotice("The page was deleted!", {
				type: 'snackbar',
			});
		} else {
			const lastError = getLastEntityDeleteError('postType', 'page', pageId);
			const message = (lastError?.message || 'There was an error.') + ' Please refresh the page and try again.'
			// Tell the user how exactly the operation has failed:
			createErrorNotice(message, {
				type: 'snackbar',
			});
		}
	};

	const { isDeleting } = useSelect(
		select => ({
			isDeleting: select(coreDataStore).isDeletingEntityRecord('postType', 'page', pageId),
		}),
		[pageId]
	);

	return (
		<Button
			variant="secondary"
			isDestructive
			onClick={handleDelete}
		>
			{isDeleting ? <Spinner /> : 'Delete'}
		</Button>
	);
}

function CreatePageButton() {
	const [isOpen, setOpen] = useState(false);
	const openModal = () => setOpen(true);
	const closeModal = () => setOpen(false);
	return (
		<>
			<Button onClick={openModal} variant="primary">
				Create a new Page
			</Button>
			{isOpen && (
				<Modal onRequestClose={closeModal} title="Create a new page">
					<CreatePageForm
						onCancel={closeModal}
						onSaveFinished={closeModal}
					/>
				</Modal>
			)}
		</>
	);
}

function PagesList({ hasResolved, pages }) {
	if (!hasResolved) {
		return <Spinner />
	}
	if (!pages?.length) {
		return <div>No results</div>
	}

	return (
		<table className="wp-list-table widefat fixed striped table-view-list">
			<thead>
				<tr>
					<th>Title</th>
					<th style={{ width: 120 }}>Actions</th>
				</tr>
			</thead>
			<tbody>
				{pages?.map(page => (
					<tr key={page.id}>
						<td>
							{decodeEntities(page.title.rendered)}
						</td>
						<td>
							<PageEditButton pageId={page.id} />
							<DeletePageButton pageId={page.id} />
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}

function Notifications() {
	const notices = useSelect(
		(select) => select(noticesStore).getNotices(),
		[]
	);
	const { removeNotice } = useDispatch(noticesStore);
	const snackbarNotices = notices.filter(({ type }) => type === 'snackbar');

	return (
		<SnackbarList
			notices={snackbarNotices}
			className="components-editor-notices__snackbar"
			onRemove={removeNotice}
		/>
	);
}

export function EditPageForm({ pageId, onCancel, onSaveFinished }) {
	const { isSaving, hasEdits, lastError, page } = useSelect(
		select => ({
			page: select(coreDataStore).getEditedEntityRecord('postType', 'page', pageId),
			lastError: select(coreDataStore).getLastEntitySaveError('postType', 'page', pageId),
			isSaving: select(coreDataStore).isSavingEntityRecord('postType', 'page', pageId),
			hasEdits: select(coreDataStore).hasEditsForEntityRecord('postType', 'page', pageId),
		}),
		[pageId]
	);

	const { editEntityRecord, saveEditedEntityRecord } = useDispatch(coreDataStore);
	const handleChange = (title) => editEntityRecord('postType', 'page', pageId, { title });
	const handleSave = async () => {
		const updatedRecord = await saveEditedEntityRecord('postType', 'page', pageId);
		if (updatedRecord) {
			onSaveFinished();
		}
	};

	return (
		<PageForm
			title={page.title}
			onChangeTitle={handleChange}
			hasEdits={hasEdits}
			lastError={lastError}
			isSaving={isSaving}
			onCancel={onCancel}
			onSave={handleSave}
		/>
	);
}

export function CreatePageForm({ onSaveFinished, onCancel }) {
	const [title, setTitle] = useState();
	const handleChange = (title) => setTitle(title);

	const { saveEntityRecord } = useDispatch(coreDataStore);
	const handleSave = async () => {
		const savedRecord = await saveEntityRecord(
			'postType',
			'page',
			{ title, status: 'publish' }
		);
		if (savedRecord) {
			onSaveFinished();
		}
	};

	const { lastError, isSaving } = useSelect(
		(select) => ({
			// Notice the missing pageId argument:
			lastError: select(coreDataStore)
				.getLastEntitySaveError('postType', 'page'),
			// Notice the missing pageId argument
			isSaving: select(coreDataStore)
				.isSavingEntityRecord('postType', 'page'),
		}),
		[]
	);

	return (
		<PageForm
			title={title}
			onChangeTitle={handleChange}
			hasEdits={!!title}
			lastError={lastError}
			isSaving={isSaving}
			onCancel={onCancel}
			onSave={handleSave}
		/>
	);
}

export function PageForm({ title, onChangeTitle, hasEdits, lastError, isSaving, onCancel, onSave }) {
	return (
		<div className="simple-gutenberg-form">
			<TextControl
				__next40pxDefaultSize
				label='Page title:'
				value={title}
				onChange={onChangeTitle}
			/>

			{lastError ? (
				<div className="form-error">
					Error: {lastError.message}
				</div>
			) : false}

			<div className="form-buttons">
				<Button
					onClick={onSave}
					variant="primary"
					disabled={!hasEdits || isSaving}
				>
					{isSaving ? <Spinner /> : 'Save'}
				</Button>

				<Button
					onClick={onCancel}
					variant="tertiary"
					disabled={isSaving}
				>
					Cancel
				</Button>
			</div>
		</div>
	);
}

window.addEventListener(
	'load',
	function () {
		render(
			<SimpleApp />,
			document.querySelector('#simple-gutenberg-app')
		);
	},
	false
);