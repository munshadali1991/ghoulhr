import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { renderAsync } from 'docx-preview';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { downloadStoredFile } from '@/shared/api/storageApi';
import { getJdResume, getJdResumePreview } from '../api/jdApi';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function base64ToUint8Array(dataBase64) {
  const binary = atob(dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/**
 * @param {{
 *   open: boolean,
 *   requestId: string | null,
 *   candidateId: string | null,
 *   fileNameHint?: string,
 *   onClose: () => void,
 * }} props
 */
export function ResumePreviewDialog({
  open,
  requestId,
  candidateId,
  fileNameHint,
  onClose,
}) {
  const pdfHost = useRef(null);
  const docxHost = useRef(null);
  const requestKey = open && requestId && candidateId ? `${requestId}:${candidateId}` : '';
  const [loadedKey, setLoadedKey] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [renderError, setRenderError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!requestKey || !requestId || !candidateId) return undefined;
    let cancelled = false;
    getJdResumePreview(requestId, candidateId)
      .then((result) => {
        if (cancelled) return;
        setPreview(result);
        setError('');
        setRenderError('');
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setPreview(null);
        setError(err?.message || 'Could not load the resume');
        setLoadedKey(requestKey);
      });
    return () => {
      cancelled = true;
    };
  }, [requestKey, requestId, candidateId]);

  useEffect(() => {
    const host = pdfHost.current;
    if (!open || !host || preview?.kind !== 'pdf' || !preview.dataBase64) return undefined;
    const data = base64ToUint8Array(preview.dataBase64);
    const task = getDocument({ data });
    let cancelled = false;
    host.replaceChildren();
    task.promise
      .then(async (pdf) => {
        if (cancelled) return;
        const containerWidth = host.clientWidth || 720;
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNumber);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: containerWidth / base.width,
          });
          const canvas = document.createElement('canvas');
          const pixelRatio = window.devicePixelRatio || 1;
          canvas.width = Math.floor(viewport.width * pixelRatio);
          canvas.height = Math.floor(viewport.height * pixelRatio);
          canvas.style.display = 'block';
          canvas.style.width = '100%';
          canvas.style.height = 'auto';
          canvas.style.marginBottom = pageNumber === pdf.numPages ? '0' : '12px';
          host.appendChild(canvas);
          const transform = pixelRatio === 1 ? undefined : [pixelRatio, 0, 0, pixelRatio, 0, 0];
          await page.render({ canvas, viewport, transform }).promise;
        }
      })
      .catch((err) => {
        if (!cancelled) setRenderError(err?.message || 'Could not render this PDF resume');
      });
    return () => {
      cancelled = true;
      task.destroy().catch(() => {});
    };
  }, [open, preview]);

  useEffect(() => {
    const host = docxHost.current;
    if (!open || !host || preview?.kind !== 'docx' || !preview.dataBase64) return undefined;
    const blob = new Blob([base64ToUint8Array(preview.dataBase64)], {
      type:
        preview.mimeType ||
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    let cancelled = false;
    host.replaceChildren();
    renderAsync(blob, host, host).catch((err) => {
      if (!cancelled) setRenderError(err?.message || 'Could not render this Word resume');
    });
    return () => {
      cancelled = true;
      host.querySelectorAll('[src^="blob:"], [href^="blob:"]').forEach((node) => {
        const url = node.src || node.href;
        if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      });
      host.replaceChildren();
    };
  }, [open, preview]);

  const loading = Boolean(requestKey) && loadedKey !== requestKey;
  const showPdf = preview?.kind === 'pdf' && preview.dataBase64 && !renderError;
  const showDocx = preview?.kind === 'docx' && !renderError;
  const showUnsupported = preview?.kind === 'unsupported' || Boolean(renderError);

  const handleDownload = async () => {
    if (!requestId || !candidateId) return;
    try {
      setDownloading(true);
      const file = await getJdResume(requestId, candidateId);
      downloadStoredFile(file);
    } catch (err) {
      setError(err?.message || 'Could not download the resume');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{preview?.fileName || fileNameHint || 'Resume'}</DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={32} />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : showPdf ? (
          <Box
            ref={pdfHost}
            sx={{
              height: '70vh',
              overflow: 'auto',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'grey.100',
            }}
          />
        ) : showDocx ? (
          <Box
            ref={docxHost}
            sx={{
              height: '70vh',
              overflow: 'auto',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          />
        ) : showUnsupported ? (
          <Typography color="text.secondary" sx={{ py: 2 }}>
            {renderError || 'Preview is not available for this file type. Download the file to open it.'}
          </Typography>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleDownload} disabled={!requestId || !candidateId || downloading}>
          Download
        </Button>
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
