package in.aditya.smartstudio;

import javafx.application.Application;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Scene;
import javafx.scene.Node;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.Stage;

import java.util.List;

public class StudioApp extends Application {
    private static final List<String> TOOLS = List.of(
        "Passport Photo Studio",
        "Document Photo Editor",
        "ID Card Front & Back",
        "Aadhaar Card Cutter",
        "PAN Card Cutter",
        "Ayushman Card Cutter",
        "Voter ID Cutter",
        "ABHA Card Cutter",
        "Ration Card Cutter",
        "e-Shram Card Cutter"
    );

    private final VBox toolCards = new VBox(12);
    private final BorderPane root = new BorderPane();
    private Label pageTitle;

    @Override
    public void start(Stage stage) {
        root.getStyleClass().add("app-root");
        root.setTop(buildTopBar());

        VBox home = buildHome();
        ScrollPane scroll = new ScrollPane(home);
        scroll.setFitToWidth(true);
        scroll.getStyleClass().add("page-scroll");
        root.setCenter(scroll);

        Scene scene = new Scene(root, 1180, 780);
        scene.getStylesheets().add(getClass().getResource("/styles.css").toExternalForm());
        stage.setTitle("Aditya Smart Studio");
        stage.setMinWidth(900);
        stage.setMinHeight(650);
        stage.setScene(scene);
        stage.show();
    }

    private HBox buildTopBar() {
        HBox bar = new HBox(18);
        bar.setAlignment(Pos.CENTER_LEFT);
        bar.setPadding(new Insets(15, 28, 15, 28));
        bar.getStyleClass().add("top-bar");

        Label brand = new Label("Aditya Smart Studio");
        brand.getStyleClass().add("brand");
        Region spacer = new Region();
        HBox.setHgrow(spacer, Priority.ALWAYS);

        Button home = navButton("Home");
        home.setOnAction(e -> showHome());
        Button allTools = navButton("All Tools");
        allTools.setOnAction(e -> showHome());
        bar.getChildren().addAll(brand, spacer, home, allTools);
        return bar;
    }

    private Button navButton(String text) {
        Button button = new Button(text);
        button.getStyleClass().add("nav-button");
        return button;
    }

    private VBox buildHome() {
        VBox page = new VBox(20);
        page.setPadding(new Insets(38, 34, 48, 34));
        page.setMaxWidth(1100);

        Label eyebrow = new Label("YOUR LOCAL DESKTOP WORKSPACE");
        eyebrow.getStyleClass().add("eyebrow");
        Label heading = new Label("Everything your studio needs.");
        heading.getStyleClass().add("hero-title");
        Label subtitle = new Label("Photo tools, document editing, ID card layouts and printing — in one place.");
        subtitle.getStyleClass().add("subtitle");

        TextField search = new TextField();
        search.setPromptText("Search studio tools...");
        search.getStyleClass().add("search-field");
        search.textProperty().addListener((obs, oldValue, newValue) -> populateTools(newValue));

        Label section = new Label("All Studio Tools");
        section.getStyleClass().add("section-title");
        toolCards.getStyleClass().add("tool-list");
        populateTools("");

        page.getChildren().addAll(eyebrow, heading, subtitle, search, section, toolCards);
        return page;
    }

    private void populateTools(String query) {
        toolCards.getChildren().clear();
        String filter = query == null ? "" : query.trim().toLowerCase();
        for (String tool : TOOLS) {
            if (!tool.toLowerCase().contains(filter)) continue;

            HBox card = new HBox(16);
            card.setAlignment(Pos.CENTER_LEFT);
            card.setPadding(new Insets(17, 20, 17, 20));
            card.getStyleClass().add("tool-card");

            VBox text = new VBox(5);
            Label title = new Label(tool);
            title.getStyleClass().add("tool-title");
            Label description = new Label(descriptionFor(tool));
            description.getStyleClass().add("tool-description");
            text.getChildren().addAll(title, description);

            Region spacer = new Region();
            HBox.setHgrow(spacer, Priority.ALWAYS);
            Label arrow = new Label("›");
            arrow.getStyleClass().add("arrow");
            card.getChildren().addAll(text, spacer, arrow);
            card.setOnMouseClicked(e -> showWorkspace(tool));
            card.setOnMouseEntered(e -> card.setStyle("-fx-cursor: hand;"));
            toolCards.getChildren().add(card);
        }
    }

    private String descriptionFor(String tool) {
        if (tool.contains("Passport")) return "Arrange passport photographs for printing.";
        if (tool.contains("Document")) return "Open and prepare document images.";
        if (tool.contains("Front & Back")) return "Prepare the front and back of an ID card.";
        return "Open the " + tool + " workspace.";
    }

    private void showWorkspace(String name) {
        if (name.equals("Passport Photo Studio")) {
            PassportPhotoStudio passport = new PassportPhotoStudio();
            Node view = passport.createView(this::showHome, root.getScene() == null ? null : root.getScene().getWindow());
            ScrollPane scroll = new ScrollPane(view);
            scroll.setFitToWidth(true);
            scroll.getStyleClass().add("page-scroll");
            root.setCenter(scroll);
            return;
        }
        VBox workspace = new VBox(16);
        workspace.setPadding(new Insets(38, 34, 48, 34));
        Label title = new Label(name);
        title.getStyleClass().add("hero-title");
        Label note = new Label("This workspace is being implemented. Your original files stay on your computer.");
        note.getStyleClass().add("subtitle");
        Button back = new Button("← Back to Home");
        back.getStyleClass().add("primary-button");
        back.setOnAction(e -> showHome());
        workspace.getChildren().addAll(title, note, back);
        ScrollPane scroll = new ScrollPane(workspace);
        scroll.setFitToWidth(true);
        scroll.getStyleClass().add("page-scroll");
        root.setCenter(scroll);
    }

    private void showHome() {
        ScrollPane scroll = new ScrollPane(buildHome());
        scroll.setFitToWidth(true);
        scroll.getStyleClass().add("page-scroll");
        root.setCenter(scroll);
    }

    public static void main(String[] args) {
        launch(args);
    }
}
