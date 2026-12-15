package in.aditya.smartstudio;

import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.print.PrinterJob;
import javafx.scene.Node;
import javafx.scene.canvas.Canvas;
import javafx.scene.canvas.GraphicsContext;
import javafx.scene.control.*;
import javafx.scene.image.Image;
import javafx.scene.image.ImageView;
import javafx.scene.image.WritableImage;
import javafx.scene.image.PixelFormat;
import javafx.scene.input.MouseEvent;
import javafx.scene.layout.*;
import javafx.scene.paint.Color;
import javafx.scene.shape.Rectangle;
import javafx.stage.FileChooser;
import javafx.stage.Window;

import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.IIOImage;
import javax.imageio.metadata.IIOMetadata;
import javax.imageio.metadata.IIOMetadataNode;
import javax.imageio.stream.ImageOutputStream;
import javax.imageio.ImageTypeSpecifier;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;

/**
 * Passport photo workflow: manual crop, live 4x6 layout, PNG export and printing.
 * The output raster is 1800x1200 pixels (4x6 inches at 300 DPI).
 */
public final class PassportPhotoStudio {
    private static final int SHEET_W = 1800;
    private static final int SHEET_H = 1200;
    private static final int PHOTO_W = 413; // 35 mm at 300 DPI
    private static final int PHOTO_H = 531; // 45 mm at 300 DPI
    private static final int GAP = 28;      // approximately 2.4 mm at 300 DPI
    private static final int LEFT = (SHEET_W - (4 * PHOTO_W + 3 * GAP)) / 2;
    private static final int TOP = (SHEET_H - (2 * PHOTO_H + GAP)) / 2;

    private BufferedImage sourceImage;
    private BufferedImage croppedPhoto;
    private final ImageView cropImage = new ImageView();
    private final Pane cropPane = new Pane();
    private final Rectangle selection = new Rectangle();
    private final Canvas sheetCanvas = new Canvas(720, 480);
    private final TextField copiesField = new TextField("8");
    private final Label sourceStatus = new Label("No photo selected");
    private final Label cropStatus = new Label("Drag over the photo to select the crop area.");
    private final Label sheetStatus = new Label("Import a photo to begin.");
    private final Button applyCropButton = new Button("Apply Crop");
    private final Button exportButton = new Button("Export 4×6 PNG");
    private final Button printButton = new Button("Print Sheet");
    private double dragStartX;
    private double dragStartY;
    private double displayX;
    private double displayY;
    private double displayW;
    private double displayH;
    private double selectionAspect = (double) PHOTO_W / PHOTO_H;
    private boolean hasSelection;

    public Node createView(Runnable backAction, Window owner) {
        VBox page = new VBox(18);
        page.setPadding(new Insets(30));
        page.setMaxWidth(1160);

        Button back = new Button("← Back to Home");
        back.getStyleClass().add("primary-button");
        back.setOnAction(e -> backAction.run());

        Label title = new Label("Passport Photo Studio");
        title.getStyleClass().add("hero-title");
        Label subtitle = new Label("35 × 45 mm portrait · 4 × 6 inch landscape · 300 DPI · 2.4 mm gap");
        subtitle.getStyleClass().add("subtitle");

        Button importButton = new Button("Import Photo");
        importButton.getStyleClass().add("primary-button");
        importButton.setOnAction(e -> importPhoto(owner));

        Label copiesLabel = new Label("Copies (1–8):");
        copiesField.setPrefColumnCount(4);
        copiesField.setMaxWidth(76);
        copiesField.textProperty().addListener((obs, oldValue, newValue) -> redrawSheet());
        HBox toolbar = new HBox(12, importButton, copiesLabel, copiesField);
        toolbar.setAlignment(Pos.CENTER_LEFT);

        cropPane.setPrefSize(360, 400);
        cropPane.setMinSize(360, 400);
        cropPane.setMaxSize(360, 400);
        cropPane.getStyleClass().add("crop-work-area");
        cropImage.setPreserveRatio(false);
        cropImage.setSmooth(true);
        selection.setFill(Color.rgb(82, 105, 200, 0.18));
        selection.setStroke(Color.web("#5269c8"));
        selection.setStrokeWidth(2);
        selection.getStrokeDashArray().setAll(7.0, 4.0);
        selection.setMouseTransparent(true);
        cropPane.getChildren().addAll(cropImage, selection);
        cropPane.addEventHandler(MouseEvent.MOUSE_PRESSED, this::beginSelection);
        cropPane.addEventHandler(MouseEvent.MOUSE_DRAGGED, this::updateSelection);
        cropPane.addEventHandler(MouseEvent.MOUSE_RELEASED, this::finishSelection);

        applyCropButton.getStyleClass().add("primary-button");
        applyCropButton.setDisable(true);
        applyCropButton.setOnAction(e -> applyCrop());
        VBox cropPanel = new VBox(10,
            new Label("1. Select your crop"),
            cropPane,
            cropStatus,
            applyCropButton,
            sourceStatus
        );
        cropPanel.getStyleClass().add("studio-panel");
        cropPanel.setAlignment(Pos.TOP_CENTER);

        sheetCanvas.setWidth(720);
        sheetCanvas.setHeight(480);
        StackPane sheetFrame = new StackPane(sheetCanvas);
        sheetFrame.getStyleClass().add("sheet-preview-frame");
        sheetFrame.setPadding(new Insets(8));
        Label sheetTitle = new Label("2. Live 4×6 Sheet Preview");
        sheetTitle.getStyleClass().add("section-title");
        Label layoutInfo = new Label("Four columns × two rows · up to 8 copies\nPhoto: 35 × 45 mm · gap: 2.4 mm\nExported PNG: 1800 × 1200 px at 300 DPI");
        layoutInfo.getStyleClass().add("tool-description");
        exportButton.getStyleClass().add("primary-button");
        printButton.getStyleClass().add("primary-button");
        exportButton.setDisable(true);
        printButton.setDisable(true);
        exportButton.setOnAction(e -> exportSheet(owner));
        printButton.setOnAction(e -> printSheet(owner));
        HBox outputActions = new HBox(10, exportButton, printButton);
        VBox sheetPanel = new VBox(12, sheetTitle, sheetFrame, layoutInfo, outputActions, sheetStatus);
        sheetPanel.getStyleClass().add("studio-panel");
        HBox workArea = new HBox(20, cropPanel, sheetPanel);
        workArea.setAlignment(Pos.TOP_LEFT);
        HBox.setHgrow(sheetPanel, Priority.ALWAYS);

        page.getChildren().addAll(back, title, subtitle, toolbar, workArea);
        redrawSheet();
        return page;
    }

    private void importPhoto(Window owner) {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Select Passport Photo");
        chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter(
            "Image files", "*.png", "*.jpg", "*.jpeg", "*.bmp"
        ));
        File selected = chooser.showOpenDialog(owner);
        if (selected == null) return;
        try {
            BufferedImage loaded = ImageIO.read(selected);
            if (loaded == null) throw new IOException("Unsupported or damaged image.");
            sourceImage = loaded;
            croppedPhoto = null;
            Image fxImage = new Image(selected.toURI().toString());
            cropImage.setImage(fxImage);
            fitCropImage(loaded.getWidth(), loaded.getHeight());
            selection.setVisible(false);
            hasSelection = false;
            sourceStatus.setText(selected.getName() + " · " + loaded.getWidth() + " × " + loaded.getHeight());
            cropStatus.setText("Drag from top-left toward bottom-right to select a crop. The selection keeps the 35:45 ratio.");
            applyCropButton.setDisable(true);
            exportButton.setDisable(true);
            printButton.setDisable(true);
            sheetStatus.setText("Select and apply a crop to preview the print sheet.");
            redrawSheet();
        } catch (IOException ex) {
            showError("Could not open image", ex.getMessage());
        }
    }

    private void fitCropImage(int imageW, int imageH) {
        double maxW = 330;
        double maxH = 370;
        double scale = Math.min(maxW / imageW, maxH / imageH);
        displayW = imageW * scale;
        displayH = imageH * scale;
        displayX = (360 - displayW) / 2.0;
        displayY = (400 - displayH) / 2.0;
        cropImage.setFitWidth(displayW);
        cropImage.setFitHeight(displayH);
        cropImage.setX(displayX);
        cropImage.setY(displayY);
    }

    private void beginSelection(MouseEvent event) {
        if (sourceImage == null || event.getX() < displayX || event.getX() > displayX + displayW
            || event.getY() < displayY || event.getY() > displayY + displayH) return;
        dragStartX = event.getX();
        dragStartY = event.getY();
        selection.setX(dragStartX);
        selection.setY(dragStartY);
        selection.setWidth(0);
        selection.setHeight(0);
        selection.setVisible(true);
        hasSelection = false;
    }

    private void updateSelection(MouseEvent event) {
        if (sourceImage == null || !selection.isVisible()) return;
        double endX = clamp(event.getX(), displayX, displayX + displayW);
        double endY = clamp(event.getY(), displayY, displayY + displayH);
        double rawW = Math.abs(endX - dragStartX);
        double rawH = Math.abs(endY - dragStartY);
        double width = Math.min(rawW, rawH * selectionAspect);
        double height = width / selectionAspect;
        double x = endX >= dragStartX ? dragStartX : dragStartX - width;
        double y = endY >= dragStartY ? dragStartY : dragStartY - height;
        selection.setX(x);
        selection.setY(y);
        selection.setWidth(Math.max(0, width));
        selection.setHeight(Math.max(0, height));
    }

    private void finishSelection(MouseEvent event) {
        if (sourceImage == null || !selection.isVisible()) return;
        hasSelection = selection.getWidth() >= 12 && selection.getHeight() >= 12;
        applyCropButton.setDisable(!hasSelection);
        cropStatus.setText(hasSelection
            ? "Crop selected at 35:45 ratio. Choose Apply Crop."
            : "Selection too small. Drag a larger crop area.");
    }

    private void applyCrop() {
        if (sourceImage == null || !hasSelection) return;
        int x = (int) Math.round((selection.getX() - displayX) * sourceImage.getWidth() / displayW);
        int y = (int) Math.round((selection.getY() - displayY) * sourceImage.getHeight() / displayH);
        int w = (int) Math.round(selection.getWidth() * sourceImage.getWidth() / displayW);
        int h = (int) Math.round(selection.getHeight() * sourceImage.getHeight() / displayH);
        x = Math.max(0, Math.min(x, sourceImage.getWidth() - 1));
        y = Math.max(0, Math.min(y, sourceImage.getHeight() - 1));
        w = Math.max(1, Math.min(w, sourceImage.getWidth() - x));
        h = Math.max(1, Math.min(h, sourceImage.getHeight() - y));
        if (w < 2 || h < 2) {
            showError("Crop too small", "Select a larger area of the photo.");
            return;
        }
        croppedPhoto = resizeCrop(sourceImage.getSubimage(x, y, w, h), PHOTO_W, PHOTO_H);
        selection.setVisible(false);
        hasSelection = false;
        cropStatus.setText("Crop applied. Import another photo to start over.");
        applyCropButton.setDisable(true);
        exportButton.setDisable(false);
        printButton.setDisable(false);
        sheetStatus.setText("Live sheet preview updated.");
        redrawSheet();
    }

    private BufferedImage resizeCrop(BufferedImage source, int width, int height) {
        BufferedImage result = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = result.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.drawImage(source, 0, 0, width, height, null);
        g.dispose();
        return result;
    }

    private int readCopies(boolean showMessage) {
        try {
            int copies = Integer.parseInt(copiesField.getText().trim());
            if (copies >= 1 && copies <= 8) return copies;
        } catch (NumberFormatException ignored) { }
        if (showMessage) showError("Invalid copy count", "A 4×6 sheet supports 1 to 8 photos. Enter a whole number in that range.");
        return -1;
    }

    private void redrawSheet() {
        GraphicsContext g = sheetCanvas.getGraphicsContext2D();
        g.setFill(Color.WHITE);
        g.fillRect(0, 0, sheetCanvas.getWidth(), sheetCanvas.getHeight());
        g.setStroke(Color.web("#d7dce5"));
        g.strokeRect(0.5, 0.5, sheetCanvas.getWidth() - 1, sheetCanvas.getHeight() - 1);
        int copies = readCopies(false);
        if (croppedPhoto == null || copies < 1) {
            g.setFill(Color.web("#788397"));
            g.fillText(croppedPhoto == null ? "Import a photo and apply a crop" : "Enter a copy count from 1 to 8", 230, 240);
            return;
        }
        double scale = sheetCanvas.getWidth() / SHEET_W;
        Image previewPhoto = toFxImage(croppedPhoto);
        for (int i = 0; i < copies; i++) {
            int col = i % 4;
            int row = i / 4;
            double x = (LEFT + col * (PHOTO_W + GAP)) * scale;
            double y = (TOP + row * (PHOTO_H + GAP)) * scale;
            g.drawImage(previewPhoto, x, y, PHOTO_W * scale, PHOTO_H * scale);
        }
        g.setFill(Color.web("#5269c8"));
        g.fillText(copies + " / 8 photos", 12, 18);
    }

    private Image toFxImage(BufferedImage image) {
        int width = image.getWidth();
        int height = image.getHeight();
        int[] pixels = image.getRGB(0, 0, width, height, null, 0, width);
        WritableImage result = new WritableImage(width, height);
        result.getPixelWriter().setPixels(0, 0, width, height, PixelFormat.getIntArgbInstance(), pixels, 0, width);
        return result;
    }

    private BufferedImage createSheet() {
        BufferedImage sheet = new BufferedImage(SHEET_W, SHEET_H, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = sheet.createGraphics();
        g.setColor(java.awt.Color.WHITE);
        g.fillRect(0, 0, SHEET_W, SHEET_H);
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        for (int i = 0; i < readCopies(true); i++) {
            int col = i % 4;
            int row = i / 4;
            g.drawImage(croppedPhoto, LEFT + col * (PHOTO_W + GAP), TOP + row * (PHOTO_H + GAP), null);
        }
        g.dispose();
        return sheet;
    }

    private void exportSheet(Window owner) {
        if (croppedPhoto == null) return;
        if (readCopies(true) < 1) return;
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Save Passport Photo Sheet");
        chooser.setInitialFileName("passport-photo-4x6.png");
        chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("PNG image", "*.png"));
        File output = chooser.showSaveDialog(owner);
        if (output == null) return;
        if (!output.getName().toLowerCase().endsWith(".png")) output = new File(output.getParentFile(), output.getName() + ".png");
        try {
            writePng300Dpi(createSheet(), output);
            sheetStatus.setText("Saved: " + output.getAbsolutePath());
            new Alert(Alert.AlertType.INFORMATION, "4×6 sheet exported at 1800 × 1200 pixels (300 DPI raster dimensions).").showAndWait();
        } catch (IOException ex) {
            showError("Export failed", ex.getMessage());
        }
    }


    private void writePng300Dpi(BufferedImage sheet, File output) throws IOException {
        ImageWriter writer = ImageIO.getImageWritersByFormatName("png").next();
        ImageWriteParam params = writer.getDefaultWriteParam();
        ImageTypeSpecifier imageType = ImageTypeSpecifier.createFromRenderedImage(sheet);
        IIOMetadata metadata = writer.getDefaultImageMetadata(imageType, params);
        String format = "javax_imageio_png_1.0";
        org.w3c.dom.Node root = metadata.getAsTree(format);
        IIOMetadataNode phys = new IIOMetadataNode("pHYs");
        phys.setAttribute("pixelsPerUnitXAxis", "11811");
        phys.setAttribute("pixelsPerUnitYAxis", "11811");
        phys.setAttribute("unitSpecifier", "meter");
        root.appendChild(phys);
        metadata.setFromTree(format, root);
        try (ImageOutputStream stream = ImageIO.createImageOutputStream(output)) {
            writer.setOutput(stream);
            writer.write(null, new IIOImage(sheet, null, metadata), params);
        } finally {
            writer.dispose();
        }
    }

    private void printSheet(Window owner) {
        if (croppedPhoto == null || readCopies(true) < 1) return;
        PrinterJob job = PrinterJob.createPrinterJob();
        if (job == null) {
            showError("Printer unavailable", "No printer is available on this computer.");
            return;
        }
        ImageView printImage = new ImageView(toFxImage(createSheet()));
        printImage.setPreserveRatio(true);
        printImage.setFitWidth(720);
        printImage.setFitHeight(480);
        if (job.showPrintDialog(owner)) {
            boolean printed = job.printPage(printImage);
            if (printed) {
                job.endJob();
                sheetStatus.setText("Print job sent. Select 4×6 inch landscape paper in printer settings.");
            } else {
                job.cancelJob();
                showError("Print failed", "The printer did not accept the sheet.");
            }
        }
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(value, max));
    }

    private void showError(String title, String message) {
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle(title);
        alert.setHeaderText(title);
        alert.setContentText(message == null ? "Unknown error" : message);
        alert.showAndWait();
    }
}
