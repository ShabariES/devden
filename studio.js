// ============================================
// COMPLETE CUSTOMIZATION STUDIO PROGRAM
// ============================================

class CustomizationStudio {
    constructor() {
        // DOM Elements
        this.previewImage = null;
        this.textLayer = null;
        this.imageLayer = null;
        this.textInput = null;
        this.colorSwatches = [];
        this.fontItems = [];
        this.productTypeSelect = null;
        this.uploadZone = null;
        this.imageUploadInput = null;
        this.addToCartBtn = null;
        this.resetBtn = null;
        this.shareBtn = null;
        
        // State
        this.activeElement = null;
        this.isDragging = false;
        this.isResizing = false;
        this.currentResizer = null;
        this.startX = 0;
        this.startY = 0;
        this.startWidth = 0;
        this.startHeight = 0;
        this.startLeft = 0;
        this.startTop = 0;
        this.currentProduct = null;
        this.basePrice = 469;
        
        // Image data
        this.uploadedImageData = null;
        this.cropperInstance = null;
        
        // Product base images
        this.productBases = {
            tshirt: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200',
            baggy: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=1200',
            customized: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=1200',
            oversized: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=1200',
            jersey: 'https://images.unsplash.com/photo-1580087444677-32049f578aa6?w=1200',
            sweater: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1200'
        };
    }
    
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.setupDragAndResize();
        this.loadDefaultState();
        console.log('Customization Studio Initialized');
    }
    
    cacheElements() {
        this.previewImage = document.getElementById('preview-image');
        this.textLayer = document.getElementById('custom-text');
        this.imageLayer = document.getElementById('custom-image-layer');
        this.textInput = document.getElementById('custom-text-input');
        this.productTypeSelect = document.getElementById('product-type');
        this.uploadZone = document.getElementById('studio-upload-zone');
        this.imageUploadInput = document.getElementById('image-upload-input');
        this.addToCartBtn = document.getElementById('add-custom-to-cart');
        this.resetBtn = document.getElementById('reset-customization');
        this.shareBtn = document.getElementById('share-design-email');
        this.colorSwatches = document.querySelectorAll('.color-swatch');
        this.fontItems = document.querySelectorAll('.font-item');
    }
    
    setupEventListeners() {
        if (this.textInput) {
            this.textInput.addEventListener('input', (e) => this.updateText(e.target.value));
        }
        if (this.productTypeSelect) {
            this.productTypeSelect.addEventListener('change', (e) => this.changeProductBase(e.target.value));
        }
        if (this.uploadZone) {
            this.uploadZone.addEventListener('click', () => this.triggerImageUpload());
            this.uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e));
            this.uploadZone.addEventListener('drop', (e) => this.handleFileDrop(e));
        }
        if (this.imageUploadInput) {
            this.imageUploadInput.addEventListener('change', (e) => this.handleImageSelect(e));
        }
        this.colorSwatches.forEach(swatch => {
            swatch.addEventListener('click', () => this.changeTextColor(swatch));
        });
        this.fontItems.forEach(item => {
            item.addEventListener('click', () => this.changeFont(item));
        });
        if (this.addToCartBtn) {
            this.addToCartBtn.addEventListener('click', () => this.addToCart());
        }
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.resetDesign());
        }
        if (this.shareBtn) {
            this.shareBtn.addEventListener('click', () => this.shareDesign());
        }
    }
    
    loadDefaultState() {
        this.updateText('DHONI');
        this.changeProductBase('tshirt');
        this.selectDefaultColor();
        this.selectDefaultFont();
        this.centerElements();
    }
    
    selectDefaultColor() {
        const defaultSwatch = document.querySelector('.color-swatch.active');
        if (defaultSwatch && this.textLayer) {
            this.textLayer.style.color = defaultSwatch.dataset.color;
        }
    }
    
    selectDefaultFont() {
        const defaultFont = document.querySelector('.font-item.active');
        if (defaultFont && this.textLayer) {
            this.textLayer.style.fontFamily = defaultFont.dataset.font;
        }
    }
    
    centerElements() {
        if (this.textLayer) {
            this.textLayer.style.left = '50%';
            this.textLayer.style.top = '50%';
            this.textLayer.style.transform = 'translate(-50%, -50%)';
            this.textLayer.style.position = 'absolute';
        }
    }
    
    updateText(value) {
        if (this.textLayer) {
            const span = this.textLayer.querySelector('span');
            if (span) {
                span.textContent = value || 'DHONI';
            }
        }
    }
    
    changeTextColor(swatch) {
        this.colorSwatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        if (this.activeElement && this.activeElement.id === 'custom-text') {
            this.activeElement.style.color = swatch.dataset.color;
        } else if (this.textLayer) {
            this.textLayer.style.color = swatch.dataset.color;
        }
    }
    
    changeFont(fontItem) {
        this.fontItems.forEach(f => f.classList.remove('active'));
        fontItem.classList.add('active');
        if (this.textLayer) {
            this.textLayer.style.fontFamily = fontItem.dataset.font;
        }
    }
    
    changeProductBase(type) {
        if (this.previewImage && this.productBases[type]) {
            this.previewImage.src = this.productBases[type];
        }
    }
    
    triggerImageUpload() {
        if (this.imageUploadInput) this.imageUploadInput.click();
    }
    
    handleDragOver(e) {
        e.preventDefault();
        if (this.uploadZone) this.uploadZone.style.border = '2px dashed var(--primary)';
    }
    
    handleFileDrop(e) {
        e.preventDefault();
        if (this.uploadZone) this.uploadZone.style.border = '1px dashed rgba(0,0,0,0.1)';
        if (e.dataTransfer.files.length > 0) this.processImageFile(e.dataTransfer.files[0]);
    }
    
    handleImageSelect(e) {
        if (e.target.files.length > 0) this.processImageFile(e.target.files[0]);
    }
    
    processImageFile(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => this.openCropperModal(event.target.result);
        reader.readAsDataURL(file);
    }
    
    openCropperModal(imageSrc) {
        const modal = document.createElement('div');
        modal.className = 'cropper-modal';
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;';
        modal.innerHTML = `
            <div style="background:white;padding:20px;max-width:600px;width:100%;border-radius:10px;">
                <div style="height:400px;background:#eee;margin-bottom:20px;"><img id="cropper-image" src="${imageSrc}" style="max-width:100%;"></div>
                <div style="display:flex;gap:10px;justify-content:flex-end;">
                    <button id="cancel-crop" class="btn-studio-outline">Cancel</button>
                    <button id="apply-crop" class="btn-studio-solid">Apply Crop</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const image = document.getElementById('cropper-image');
        const cropper = new Cropper(image, { aspectRatio: 1, viewMode: 1 });
        
        document.getElementById('cancel-crop').onclick = () => { cropper.destroy(); modal.remove(); };
        document.getElementById('apply-crop').onclick = () => {
            const canvas = cropper.getCroppedCanvas();
            this.addImageToDesign(canvas.toDataURL());
            cropper.destroy();
            modal.remove();
        };
    }
    
    addImageToDesign(imageData) {
        if (!this.imageLayer) return;
        const preview = this.imageLayer.querySelector('#uploaded-image-preview');
        if (preview) preview.src = imageData;
        this.imageLayer.style.display = 'block';
        this.imageLayer.style.width = '150px';
        this.imageLayer.style.height = '150px';
        this.selectElement(this.imageLayer);
    }
    
    setupDragAndResize() {
        document.addEventListener('mousedown', (e) => this.onDragStart(e));
        document.addEventListener('mousemove', (e) => this.onDragMove(e));
        document.addEventListener('mouseup', () => this.onDragEnd());
    }
    
    onDragStart(e) {
        const target = e.target;
        const element = target.closest('.draggable-element');
        const resizer = target.closest('.resizer');
        
        if (resizer) {
            this.isResizing = true;
            this.currentResizer = resizer;
            this.activeElement = resizer.parentElement;
            this.startX = e.clientX;
            this.startY = e.clientY;
            this.startWidth = this.activeElement.offsetWidth;
            this.startHeight = this.activeElement.offsetHeight;
            this.startLeft = this.activeElement.offsetLeft;
            this.startTop = this.activeElement.offsetTop;
            return;
        }
        
        if (element) {
            this.isDragging = true;
            this.activeElement = element;
            this.selectElement(element);
            this.startX = e.clientX - element.offsetLeft;
            this.startY = e.clientY - element.offsetTop;
        }
    }
    
    onDragMove(e) {
        if (!this.isDragging && !this.isResizing) return;
        if (this.isDragging && this.activeElement) {
            this.activeElement.style.transform = 'none';
            this.activeElement.style.left = `${e.clientX - this.startX}px`;
            this.activeElement.style.top = `${e.clientY - this.startY}px`;
        }
        if (this.isResizing && this.activeElement) {
            const dx = e.clientX - this.startX;
            const dy = e.clientY - this.startY;
            if (this.currentResizer.classList.contains('resizer-br')) {
                this.activeElement.style.width = `${this.startWidth + dx}px`;
                this.activeElement.style.height = `${this.startHeight + dy}px`;
            }
        }
    }
    
    onDragEnd() { this.isDragging = false; this.isResizing = false; }
    
    selectElement(el) {
        document.querySelectorAll('.draggable-element').forEach(e => e.classList.remove('active'));
        if (el) el.classList.add('active');
    }
    
    resetDesign() {
        this.updateText('DHONI');
        if (this.imageLayer) this.imageLayer.style.display = 'none';
        this.centerElements();
    }
    
    async addToCart() {
        const canvas = await html2canvas(this.previewImage.parentElement);
        const designData = canvas.toDataURL();
        // Custom event to trigger global cart
        const event = new CustomEvent('addCustomToCart', { 
            detail: { 
                name: `Custom ${this.productTypeSelect.value}`, 
                price: 469, 
                img: designData,
                id: `custom-${Date.now()}`
            } 
        });
        document.dispatchEvent(event);
    }
    
    async shareDesign() {
        const canvas = await html2canvas(this.previewImage.parentElement);
        const link = document.createElement('a');
        link.download = 'my-design.png';
        link.href = canvas.toDataURL();
        link.click();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('studio-preview')) {
        const studio = new CustomizationStudio();
        studio.init();
    }
});
