package in.aditya.smartstudio;

import javafx.embed.swing.SwingFXUtils;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Node;
import javafx.scene.control.*;
import javafx.scene.image.Image;
import javafx.scene.image.ImageView;
import javafx.scene.layout.*;
import javafx.stage.FileChooser;
import javafx.stage.Window;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;

/**
 * First working passport-sheet workflow.
 * Prints eight 35x45 mm portrait crops on a 4x6 inch landscape sheet
 * at 300 DPI, with 2.4 mm gaps.
 */
public final class PassportPhotoStudio {
    private static final int SHEET_W = 1800;
    private static final int SHEET_H = 1200;
    private static final int PHOTO_W = 413;
    private static final int PHOTO_H = 531;
    private static final int GAP = 28; // approximately 2.4 mm at 300 DPI
    private static final int LEFT = (SHEET_W - (4 * PHOTO_W + 3 * GAP)) / 2;
    private static final int TOP = (SHEET_H - (2 * PHOTO_H + GAP)) / 2;

    private File sourceFile;
    private BufferedImage sourceImage;
    private final ImageView photoPreview = new ImageView();
    private final Label sourceStatus = new Label("No photo selected");
    private final TextField copiesField = new TextField("8");
    private final Label sheetStatus = new Label("Import a photo to begin.");
    private final Button exportButton = new Button("Export 4×6 Sheet");

    public Node createView(Runnable backAction, Window owner) {
        VBox page = new VBox(18);
        page.setPadding(new Insets(34));
        page.setMaxWidth(1080);

        Button back = new Button("← Back to Home");
        back.getStyleClass().add("primary-button");
        back.setOnAction(e -> backAction.run());

        Label title = new Label("Passport Photo Studio");
        title.getStyleClass().add("hero-title");
        Label subtitle = new Label("35 × 45 mm portrait photos · 4 × 6 inch landscape sheet · 300 DPI");
        subtitle.getStyleClass().add("subtitle");

        HBox actions = new HBox(12);
        actions.setAlignment(Pos.CENTER_LEFT);
        Button importButton = new Button("Import Photo");
        importButton.getStyleClass().add("primary-button");
        importButton.setOnAction(e -> importPhoto(owner));
        Label copiesLabel = new Label("Copies (maximum 8):");
        copiesField.setPrefColumnCount(4);
        copiesField.setMaxWidth(90);
        actions.getChildren().addAll(importButton, copiesLabel, copiesField);

        photoPreview.setFitWidth(210);
        photoPreview.setFitHeight(270);
        photoPreview.setPreserveRatio(true);
        photoPreview.setSmooth(true);
        StackPane previewFrame = new StackPane(photoPreview);
        previewFrame.setMinSize(250, 300);
        previewFrame.setMaxSize(250, 300);
        previewFrame.getStyleClass().add("preview-frame");

        VBox sourcePanel = new VBox(10, new Label("Source Photo"), previewFrame, sourceStatus);
        sourcePanel.setAlignment(Pos.TOP_CENTER);
        sourcePanel.getStyleClass().add("studio-panel");

        VBox settingsPanel = new VBox(12);
        settingsPanel.getStyleClass().add("studio-panel");
        Label layoutTitle = new Label("Print Layout");
        layoutTitle.getStyleClass().add("section-title");
        Label layoutInfo = new Label("4 columns × 2 rows\n8 photos per 4×6 sheet\n2.4 mm cutting gap\nNo stretching; aspect ratio preserved.");
        layoutInfo.getStyleClass().add("tool-description");
        exportButton.getStyleClass().add("primary-button");
        exportButton.setDisable(true);
        exportButton.setOnAction(e -> exportSheet(owner));
        settingsPanel.getChildren().addAll(layoutTitle, layoutInfo, exportButton, sheetStatus);

        HBox content = new HBox(22, sourcePanel, settingsPanel);
        content.setAlignment(Pos.TOP_LEFT);
        page.getChildren().addAll(back, title, subtitle, actions, content);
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
            sourceFile = selected;
            sourceImage = loaded;
            photoPreview.setImage(new Image(selected.toURI().toString()));
            sourceStatus.setText(selected.getName() + " · " + loaded.getWidth() + " × " + loaded.getHeight());
            exportButton.setDisable(false);
            sheetStatus.setText("Ready to create the sheet.");
        } catch (IOException ex) {
            showError("Could not open image", ex.getMessage());
        }
    }

    private void exportSheet(Window owner) {
        if (sourceImage == null) return;
        int copies;
        try {
            copies = Integer.parseInt(copiesField.getText().trim());
        } catch (NumberFormatException ex) {
            showError("Invalid copy count", "Enter a whole number from 1 to 8.");
            return;
        }
        if (copies < 1 || copies > 8) {
            showError("Copy limit", "A 4×6 sheet supports a maximum of 8 photos. Enter 1 to 8.");
            return;
        }

        FileChooser chooser = new FileChooser();
        chooser.setTitle("Save Passport Photo Sheet");
        chooser.setInitialFileName("passport-photo-4x6.png");
        chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("PNG image", "*.png"));
        File output = chooser.showSaveDialog(owner);
        if (output == null) return;

        try {
            BufferedImage sheet = new BufferedImage(SHEET_W, SHEET_H, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = sheet.createGraphics();
            g.setColor(java.awt.Color.WHITE);
            g.fillRect(0, 0, SHEET_W, SHEET_H);
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            BufferedImage crop = centerCrop(sourceImage, PHOTO_W, PHOTO_H);
            for (int i = 0; i < copies; i++) {
                int col = i % 4;
                int row = i / 4;
                int x = LEFT + col * (PHOTO_W + GAP);
                int y = TOP + row * (PHOTO_H + GAP);
                g.drawImage(crop, x, y, PHOTO_W, PHOTO_H, null);
            }
            g.dispose();
            if (!ImageIO.write(sheet, "png", output)) throw new IOException("PNG writer is unavailable.");
            sheetStatus.setText("Saved: " + output.getName());
            new Alert(Alert.AlertType.INFORMATION, "Your 4×6 sheet was exported successfully.").showAndWait();
        } catch (IOException ex) {
            showError("Export failed", ex.getMessage());
        }
    }

    private BufferedImage centerCrop(BufferedImage source, int targetW, int targetH) {
        double targetRatio = (double) targetW / targetH;
        double sourceRatio = (double) source.getWidth() / source.getHeight();
        int cropW = source.getWidth();
        int cropH = source.getHeight();
        if (sourceRatio > targetRatio) {
            cropW = (int) Math.round(source.getHeight() * targetRatio);
        } else {
            cropH = (int) Math.round(source.getWidth() / targetRatio);
        }
        int x = (source.getWidth() - cropW) / 2;
        int y = (source.getHeight() - cropH) / 2;
        BufferedImage result = new BufferedImage(targetW, targetH, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = result.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.drawImage(source, 0, 0, targetW, targetH, x, y, x + cropW, y + cropH, null);
        g.dispose();
        return result;
    }

    private void showError(String title, String message) {
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle(title);
        alert.setHeaderText(title);
        alert.setContentText(message == null ? "Unknown error" : message);
        alert.showAndWait();
    }
}
