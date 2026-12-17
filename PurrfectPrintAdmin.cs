using System;
using System.IO;
using System.Text;
using System.Drawing;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Web.Script.Serialization;

// Modelos de Datos
public class Order {
    public int id { get; set; }
    public string nombre_cliente { get; set; }
    public string telefono_cliente { get; set; }
    public string direccion_envio { get; set; }
    public decimal total { get; set; }
    public string estado { get; set; }
    public string created_at { get; set; }
}

public class Product {
    public int id { get; set; }
    public string nombre { get; set; }
    public string descripcion { get; set; }
    public decimal precio { get; set; }
    public int stock { get; set; }
    public string imagen_url { get; set; }
    public string categoria { get; set; }
    public int activo { get; set; }
    public int en_oferta { get; set; }
    public int porcentaje_descuento { get; set; }
}

public class LoginResponse {
    public string message { get; set; }
    public string token { get; set; }
}

public class Category {
    public int id { get; set; }
    public string nombre { get; set; }
    public string created_at { get; set; }
}

public class Subcategory {
    public int id { get; set; }
    public string nombre { get; set; }
    public int categoria_id { get; set; }
    public string created_at { get; set; }
}

// Ventana de Iniciar Sesión
public class LoginForm : Form {
    private TextBox txtUser;
    private TextBox txtPassword;
    private Button btnLogin;
    private Label lblError;
    private static readonly HttpClient client = new HttpClient();

    public LoginForm() {
        // Configuración de la Ventana
        this.Text = "Purrfect Print Industrial Precision - Acceso Vendedor";
        this.Width = 400;
        this.Height = 420;
        this.FormBorderStyle = FormBorderStyle.FixedDialog;
        this.MaximizeBox = false;
        this.StartPosition = FormStartPosition.CenterScreen;
        this.BackColor = Color.FromArgb(11, 17, 30); // Fondo oscuro
        this.Font = new Font("Segoe UI", 9.5F);

        // Logo / Icono
        Panel pnlLogo = new Panel();
        pnlLogo.Size = new Size(54, 54);
        pnlLogo.Location = new Point(173, 25);
        pnlLogo.BackColor = Color.FromArgb(255, 133, 27); // Safety Orange
        Label lblLogo = new Label();
        lblLogo.Text = "Purrfect Print";
        lblLogo.ForeColor = Color.Black;
        lblLogo.Font = new Font("Segoe UI", 12F, FontStyle.Bold);
        lblLogo.Dock = DockStyle.Fill;
        lblLogo.TextAlign = ContentAlignment.MiddleCenter;
        pnlLogo.Controls.Add(lblLogo);
        this.Controls.Add(pnlLogo);

        // Título Principal
        Label lblTitle = new Label();
        lblTitle.Text = "ACCESO VENDEDOR";
        lblTitle.ForeColor = Color.White;
        lblTitle.Font = new Font("Segoe UI", 13F, FontStyle.Bold);
        lblTitle.Location = new Point(0, 95);
        lblTitle.Width = 400;
        lblTitle.TextAlign = ContentAlignment.MiddleCenter;
        this.Controls.Add(lblTitle);

        // Subtítulo
        Label lblSub = new Label();
        lblSub.Text = "Consola de Administración de Stock y Pedidos";
        lblSub.ForeColor = Color.FromArgb(148, 163, 184);
        lblSub.Font = new Font("Segoe UI", 8.5F);
        lblSub.Location = new Point(0, 125);
        lblSub.Width = 400;
        lblSub.TextAlign = ContentAlignment.MiddleCenter;
        this.Controls.Add(lblSub);

        // Campo: Usuario
        Label lblUser = new Label();
        lblUser.Text = "USUARIO";
        lblUser.ForeColor = Color.FromArgb(148, 163, 184);
        lblUser.Font = new Font("Segoe UI", 7.5F, FontStyle.Bold);
        lblUser.Location = new Point(50, 165);
        lblUser.Width = 300;
        this.Controls.Add(lblUser);

        txtUser = new TextBox();
        txtUser.Location = new Point(50, 185);
        txtUser.Width = 300;
        txtUser.Text = "admin"; // default
        txtUser.BackColor = Color.FromArgb(30, 41, 59);
        txtUser.ForeColor = Color.White;
        txtUser.BorderStyle = BorderStyle.FixedSingle;
        this.Controls.Add(txtUser);

        // Campo: Contraseña
        Label lblPass = new Label();
        lblPass.Text = "CONTRASEÑA";
        lblPass.ForeColor = Color.FromArgb(148, 163, 184);
        lblPass.Font = new Font("Segoe UI", 7.5F, FontStyle.Bold);
        lblPass.Location = new Point(50, 225);
        lblPass.Width = 300;
        this.Controls.Add(lblPass);

        txtPassword = new TextBox();
        txtPassword.Location = new Point(50, 245);
        txtPassword.Width = 300;
        txtPassword.PasswordChar = '•';
        txtPassword.Text = "123456"; // default seed password
        txtPassword.BackColor = Color.FromArgb(30, 41, 59);
        txtPassword.ForeColor = Color.White;
        txtPassword.BorderStyle = BorderStyle.FixedSingle;
        this.Controls.Add(txtPassword);

        // Mensaje de Error
        lblError = new Label();
        lblError.Location = new Point(50, 280);
        lblError.Width = 300;
        lblError.Height = 35;
        lblError.ForeColor = Color.FromArgb(239, 68, 68); // Rojo
        lblError.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
        lblError.TextAlign = ContentAlignment.MiddleCenter;
        this.Controls.Add(lblError);

        // Botón Iniciar Sesión
        btnLogin = new Button();
        btnLogin.Text = "INICIAR SESIÓN";
        btnLogin.Location = new Point(50, 320);
        btnLogin.Width = 300;
        btnLogin.Height = 40;
        btnLogin.FlatStyle = FlatStyle.Flat;
        btnLogin.FlatAppearance.BorderSize = 0;
        btnLogin.BackColor = Color.FromArgb(255, 133, 27); // Safety Orange
        btnLogin.ForeColor = Color.Black;
        btnLogin.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
        btnLogin.Cursor = Cursors.Hand;
        btnLogin.Click += new EventHandler(BtnLogin_Click);
        this.Controls.Add(btnLogin);
    }

    private async void BtnLogin_Click(object sender, EventArgs e) {
        lblError.Text = "";
        btnLogin.Enabled = false;
        btnLogin.Text = "AUTENTICANDO...";

        string user = txtUser.Text.Trim();
        string pass = txtPassword.Text;

        if (string.IsNullOrEmpty(user) || string.IsNullOrEmpty(pass)) {
            lblError.Text = "Todos los campos son obligatorios.";
            ResetButton();
            return;
        }

        try {
            var payload = new { usuario = user, password = pass };
            string json = new JavaScriptSerializer().Serialize(payload);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            HttpResponseMessage response = await client.PostAsync("http://localhost:3001/api/auth/login", content);

            if (response.IsSuccessStatusCode) {
                string responseString = await response.Content.ReadAsStringAsync();
                var loginData = new JavaScriptSerializer().Deserialize<LoginResponse>(responseString);

                string token = loginData.token;

                // Esconder este form y abrir Dashboard
                this.Hide();
                DashboardForm dashboard = new DashboardForm(token, user);
                dashboard.ShowDialog();
                this.Close(); // Cerrar programa al salir del dashboard
            } else {
                string errResponse = await response.Content.ReadAsStringAsync();
                try {
                    var errData = new JavaScriptSerializer().Deserialize<Dictionary<string, string>>(errResponse);
                    lblError.Text = errData.ContainsKey("message") ? errData["message"] : "Credenciales inválidas.";
                } catch {
                    lblError.Text = "Credenciales incorrectas.";
                }
                ResetButton();
            }
        } catch (Exception ex) {
            Console.WriteLine(ex);
            lblError.Text = "Error de conexión con el backend (puerto 3000).";
            ResetButton();
        }
    }

    private void ResetButton() {
        btnLogin.Enabled = true;
        btnLogin.Text = "INICIAR SESIÓN";
    }
}

// Ventana de Panel de Control (Dashboard)
public class DashboardForm : Form {
    private readonly string token;
    private readonly string username;
    private static readonly HttpClient client = new HttpClient();

    // Controles de Pedidos
    private DataGridView dgvPedidos;
    private ComboBox cmbEstado;
    private Button btnActualizarEstado;
    private Label lblStatusOrders;

    // Controles de Publicar
    private TextBox txtProdNombre;
    private ComboBox cmbProdCategoria;
    private ComboBox cmbProdSubcategoria;
    private NumericUpDown numProdPrecio;
    private NumericUpDown numProdStock;
    private TextBox txtProdDescripcion;
    private Label lblSelectedFile;
    private string selectedImagePath = "";
    private Button btnPublicar;
    private List<Category> allCategories = new List<Category>();
    private List<Subcategory> allSubcategories = new List<Subcategory>();

    // Controles de Catálogo
    private DataGridView dgvProductos;
    private Label lblStatusStock;

    public DashboardForm(string token, string username) {
        this.token = token;
        this.username = username;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        // Configuración de la Ventana
        this.Text = "Purrfect Print Industrial Precision - Panel de Administración";
        this.Width = 1000;
        this.Height = 700;
        this.StartPosition = FormStartPosition.CenterScreen;
        this.BackColor = Color.FromArgb(248, 250, 252); // Fondo claro
        this.Font = new Font("Segoe UI", 9F);

        // Encabezado Superior (Deep Navy)
        Panel pnlHeader = new Panel();
        pnlHeader.Height = 70;
        pnlHeader.Dock = DockStyle.Top;
        pnlHeader.BackColor = Color.FromArgb(0, 31, 63); // Deep Navy

        Label lblHeaderTitle = new Label();
        lblHeaderTitle.Text = "CONSOLA DE CONTROL GENERAL";
        lblHeaderTitle.ForeColor = Color.White;
        lblHeaderTitle.Font = new Font("Segoe UI", 12F, FontStyle.Bold);
        lblHeaderTitle.Location = new Point(20, 15);
        lblHeaderTitle.AutoSize = true;
        pnlHeader.Controls.Add(lblHeaderTitle);

        Label lblHeaderSub = new Label();
        lblHeaderSub.Text = "Purrfect Print Industrial Precision — Software Vendedor";
        lblHeaderSub.ForeColor = Color.FromArgb(175, 200, 240);
        lblHeaderSub.Font = new Font("Segoe UI", 8F);
        lblHeaderSub.Location = new Point(20, 38);
        lblHeaderSub.AutoSize = true;
        pnlHeader.Controls.Add(lblHeaderSub);

        // Botón Salir
        Button btnLogout = new Button();
        btnLogout.Text = "CERRAR SESIÓN";
        btnLogout.Size = new Size(130, 35);
        btnLogout.Location = new Point(840, 17);
        btnLogout.FlatStyle = FlatStyle.Flat;
        btnLogout.FlatAppearance.BorderColor = Color.FromArgb(239, 68, 68);
        btnLogout.BackColor = Color.FromArgb(127, 29, 29); // Rojo oscuro
        btnLogout.ForeColor = Color.White;
        btnLogout.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
        btnLogout.Cursor = Cursors.Hand;
        btnLogout.Click += (s, e) => this.Close();
        pnlHeader.Controls.Add(btnLogout);

        Label lblUser = new Label();
        lblUser.Text = "Vendedor: " + username.ToUpper();
        lblUser.ForeColor = Color.White;
        lblUser.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
        lblUser.Location = new Point(680, 25);
        lblUser.Width = 150;
        lblUser.TextAlign = ContentAlignment.MiddleRight;
        pnlHeader.Controls.Add(lblUser);

        this.Controls.Add(pnlHeader);

        // Tab Control
        TabControl tabControl = new TabControl();
        tabControl.Dock = DockStyle.Fill;
        tabControl.Padding = new Point(12, 6);

        // TAB 1: Pedidos / Impresiones
        TabPage tabPedidos = new TabPage("Ordenes e Impresiones 🚚");
        tabPedidos.BackColor = Color.White;
        InitializePedidosTab(tabPedidos);
        tabControl.TabPages.Add(tabPedidos);

        // TAB 2: Publicar Artículo
        TabPage tabPublicar = new TabPage("Publicar Artículo ➕");
        tabPublicar.BackColor = Color.White;
        InitializePublicarTab(tabPublicar);
        tabControl.TabPages.Add(tabPublicar);

        // TAB 3: Catálogo y Stock
        TabPage tabCatalogo = new TabPage("Inventario de Stock 📦");
        tabCatalogo.BackColor = Color.White;
        InitializeCatalogoTab(tabCatalogo);
        tabControl.TabPages.Add(tabCatalogo);

        this.Controls.Add(tabControl);

        // Carga Inicial de Datos
        this.Load += async (s, e) => {
            await RefreshPedidos();
            await RefreshProductos();
            await RefreshCategorias();
            await RefreshSubcategorias();
        };
    }

    // Inicializar Tab 1: Pedidos
    private void InitializePedidosTab(TabPage page) {
        // Panel superior para recarga y estatus
        Panel pnlTop = new Panel();
        pnlTop.Height = 50;
        pnlTop.Dock = DockStyle.Top;

        Button btnRefresh = new Button();
        btnRefresh.Text = "Refrescar Listado";
        btnRefresh.Location = new Point(15, 10);
        btnRefresh.Size = new Size(130, 30);
        btnRefresh.Click += async (s, e) => await RefreshPedidos();
        pnlTop.Controls.Add(btnRefresh);

        lblStatusOrders = new Label();
        lblStatusOrders.Text = "Cargando pedidos...";
        lblStatusOrders.Location = new Point(160, 17);
        lblStatusOrders.AutoSize = true;
        lblStatusOrders.Font = new Font("Segoe UI", 8.5F, FontStyle.Italic);
        pnlTop.Controls.Add(lblStatusOrders);

        page.Controls.Add(pnlTop);

        // DataGridView
        dgvPedidos = new DataGridView();
        dgvPedidos.Dock = DockStyle.Fill;
        dgvPedidos.AllowUserToAddRows = false;
        dgvPedidos.AllowUserToDeleteRows = false;
        dgvPedidos.ReadOnly = true;
        dgvPedidos.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        dgvPedidos.MultiSelect = false;
        dgvPedidos.BackgroundColor = Color.White;
        dgvPedidos.BorderStyle = BorderStyle.None;
        dgvPedidos.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        dgvPedidos.RowHeadersVisible = false;
        dgvPedidos.SelectionChanged += new EventHandler(DgvPedidos_SelectionChanged);
        page.Controls.Add(dgvPedidos);

        // Panel de acciones inferior
        Panel pnlActions = new Panel();
        pnlActions.Height = 70;
        pnlActions.Dock = DockStyle.Bottom;
        pnlActions.BackColor = Color.FromArgb(241, 245, 249);
        pnlActions.BorderStyle = BorderStyle.FixedSingle;

        Label lblChangeState = new Label();
        lblChangeState.Text = "CAMBIAR ESTADO DE ENVÍO:";
        lblChangeState.Location = new Point(20, 25);
        lblChangeState.AutoSize = true;
        lblChangeState.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        pnlActions.Controls.Add(lblChangeState);

        cmbEstado = new ComboBox();
        cmbEstado.DropDownStyle = ComboBoxStyle.DropDownList;
        cmbEstado.Items.AddRange(new object[] { "Pendiente", "Preparando", "Enviado", "Entregado" });
        cmbEstado.Location = new Point(210, 21);
        cmbEstado.Width = 150;
        cmbEstado.Enabled = false;
        pnlActions.Controls.Add(cmbEstado);

        btnActualizarEstado = new Button();
        btnActualizarEstado.Text = "GUARDAR ESTADO";
        btnActualizarEstado.Location = new Point(380, 20);
        btnActualizarEstado.Size = new Size(150, 30);
        btnActualizarEstado.BackColor = Color.FromArgb(0, 31, 63);
        btnActualizarEstado.ForeColor = Color.White;
        btnActualizarEstado.FlatStyle = FlatStyle.Flat;
        btnActualizarEstado.Font = new Font("Segoe UI", 8F, FontStyle.Bold);
        btnActualizarEstado.Cursor = Cursors.Hand;
        btnActualizarEstado.Enabled = false;
        btnActualizarEstado.Click += new EventHandler(BtnActualizarEstado_Click);
        pnlActions.Controls.Add(btnActualizarEstado);

        page.Controls.Add(pnlActions);
    }

    // Inicializar Tab 2: Publicar Producto
    private void InitializePublicarTab(TabPage page) {
        Panel pnlForm = new Panel();
        pnlForm.Width = 600;
        pnlForm.Height = 550;
        pnlForm.Location = new Point(180, 20);
        pnlForm.BackColor = Color.White;
        pnlForm.BorderStyle = BorderStyle.FixedSingle;

        Label lblFormTitle = new Label();
        lblFormTitle.Text = "PUBLICAR NUEVO ARTÍCULO";
        lblFormTitle.Font = new Font("Segoe UI", 11F, FontStyle.Bold);
        lblFormTitle.ForeColor = Color.FromArgb(0, 31, 63);
        lblFormTitle.Location = new Point(25, 20);
        lblFormTitle.Width = 550;
        pnlForm.Controls.Add(lblFormTitle);

        // Nombre
        Label lblN = new Label();
        lblN.Text = "Nombre del Producto *";
        lblN.Location = new Point(25, 65);
        lblN.Width = 550;
        pnlForm.Controls.Add(lblN);
        txtProdNombre = new TextBox();
        txtProdNombre.Location = new Point(25, 85);
        txtProdNombre.Width = 540;
        pnlForm.Controls.Add(txtProdNombre);

        // Categoria
        Label lblC = new Label();
        lblC.Text = "Categoría Principal * (Elige o escribe)";
        lblC.Location = new Point(25, 125);
        lblC.Width = 250;
        pnlForm.Controls.Add(lblC);
        cmbProdCategoria = new ComboBox();
        cmbProdCategoria.Location = new Point(25, 145);
        cmbProdCategoria.Width = 250;
        cmbProdCategoria.DropDownStyle = ComboBoxStyle.DropDown;
        cmbProdCategoria.SelectedIndexChanged += (s, e) => FilterSubcategories();
        pnlForm.Controls.Add(cmbProdCategoria);

        // Subcategoria
        Label lblSub = new Label();
        lblSub.Text = "Subcategoría * (Elige o escribe)";
        lblSub.Location = new Point(315, 125);
        lblSub.Width = 250;
        pnlForm.Controls.Add(lblSub);
        cmbProdSubcategoria = new ComboBox();
        cmbProdSubcategoria.Location = new Point(315, 145);
        cmbProdSubcategoria.Width = 250;
        cmbProdSubcategoria.DropDownStyle = ComboBoxStyle.DropDown;
        pnlForm.Controls.Add(cmbProdSubcategoria);

        // Precio
        Label lblP = new Label();
        lblP.Text = "Precio Unitario ($) *";
        lblP.Location = new Point(25, 185);
        lblP.Width = 250;
        pnlForm.Controls.Add(lblP);
        numProdPrecio = new NumericUpDown();
        numProdPrecio.DecimalPlaces = 2;
        numProdPrecio.Maximum = 9999999;
        numProdPrecio.Location = new Point(25, 205);
        numProdPrecio.Width = 250;
        pnlForm.Controls.Add(numProdPrecio);

        // Stock
        Label lblS = new Label();
        lblS.Text = "Stock Inicial *";
        lblS.Location = new Point(315, 185);
        lblS.Width = 250;
        pnlForm.Controls.Add(lblS);
        numProdStock = new NumericUpDown();
        numProdStock.Maximum = 99999;
        numProdStock.Location = new Point(315, 205);
        numProdStock.Width = 250;
        pnlForm.Controls.Add(numProdStock);

        // Descripcion
        Label lblD = new Label();
        lblD.Text = "Descripción Técnica / Detalles";
        lblD.Location = new Point(25, 245);
        lblD.Width = 550;
        pnlForm.Controls.Add(lblD);
        txtProdDescripcion = new TextBox();
        txtProdDescripcion.Multiline = true;
        txtProdDescripcion.Height = 70;
        txtProdDescripcion.Location = new Point(25, 265);
        txtProdDescripcion.Width = 540;
        pnlForm.Controls.Add(txtProdDescripcion);

        // Imagen
        Label lblImg = new Label();
        lblImg.Text = "Imagen de Catálogo";
        lblImg.Location = new Point(25, 350);
        lblImg.Width = 550;
        pnlForm.Controls.Add(lblImg);

        Button btnBrowse = new Button();
        btnBrowse.Text = "Buscar Archivo Imagen...";
        btnBrowse.Location = new Point(25, 370);
        btnBrowse.Size = new Size(180, 30);
        btnBrowse.Click += new EventHandler(BtnBrowse_Click);
        pnlForm.Controls.Add(btnBrowse);

        lblSelectedFile = new Label();
        lblSelectedFile.Text = "Ninguna imagen seleccionada.";
        lblSelectedFile.ForeColor = Color.Gray;
        lblSelectedFile.Location = new Point(220, 377);
        lblSelectedFile.Width = 345;
        pnlForm.Controls.Add(lblSelectedFile);

        // Botón Publicar
        btnPublicar = new Button();
        btnPublicar.Text = "PUBLICAR PRODUCTO EN EL CATÁLOGO";
        btnPublicar.Location = new Point(25, 435);
        btnPublicar.Width = 540;
        btnPublicar.Height = 45;
        btnPublicar.BackColor = Color.FromArgb(255, 133, 27); // Safety Orange
        btnPublicar.ForeColor = Color.Black;
        btnPublicar.FlatStyle = FlatStyle.Flat;
        btnPublicar.FlatAppearance.BorderSize = 0;
        btnPublicar.Font = new Font("Segoe UI", 9.5F, FontStyle.Bold);
        btnPublicar.Cursor = Cursors.Hand;
        btnPublicar.Click += new EventHandler(BtnPublicar_Click);
        pnlForm.Controls.Add(btnPublicar);

        page.Controls.Add(pnlForm);
    }

    // Inicializar Tab 3: Catálogo
    private void InitializeCatalogoTab(TabPage page) {
        Panel pnlTop = new Panel();
        pnlTop.Height = 50;
        pnlTop.Dock = DockStyle.Top;

        Button btnRefresh = new Button();
        btnRefresh.Text = "Refrescar Catálogo";
        btnRefresh.Location = new Point(15, 10);
        btnRefresh.Size = new Size(130, 30);
        btnRefresh.Click += async (s, e) => await RefreshProductos();
        pnlTop.Controls.Add(btnRefresh);

        Button btnDelete = new Button();
        btnDelete.Text = "Desactivar / Eliminar Item";
        btnDelete.Location = new Point(160, 10);
        btnDelete.Size = new Size(180, 30);
        btnDelete.BackColor = Color.FromArgb(254, 242, 242);
        btnDelete.ForeColor = Color.FromArgb(220, 38, 38);
        btnDelete.FlatStyle = FlatStyle.Flat;
        btnDelete.FlatAppearance.BorderColor = Color.FromArgb(254, 226, 226);
        btnDelete.Font = new Font("Segoe UI", 8.5F, FontStyle.Bold);
        btnDelete.Click += new EventHandler(BtnDeleteProduct_Click);
        pnlTop.Controls.Add(btnDelete);

        lblStatusStock = new Label();
        lblStatusStock.Text = "Cargando inventario...";
        lblStatusStock.Location = new Point(360, 17);
        lblStatusStock.AutoSize = true;
        lblStatusStock.Font = new Font("Segoe UI", 8.5F, FontStyle.Italic);
        pnlTop.Controls.Add(lblStatusStock);

        page.Controls.Add(pnlTop);

        // DataGridView
        dgvProductos = new DataGridView();
        dgvProductos.Dock = DockStyle.Fill;
        dgvProductos.AllowUserToAddRows = false;
        dgvProductos.AllowUserToDeleteRows = false;
        dgvProductos.ReadOnly = true;
        dgvProductos.SelectionMode = DataGridViewSelectionMode.FullRowSelect;
        dgvProductos.MultiSelect = false;
        dgvProductos.BackgroundColor = Color.White;
        dgvProductos.BorderStyle = BorderStyle.None;
        dgvProductos.AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill;
        dgvProductos.RowHeadersVisible = false;
        page.Controls.Add(dgvProductos);
    }

    // --- ACCIONES Y LLAMADAS API ---

    // Carga de Pedidos
    private async Task RefreshPedidos() {
        lblStatusOrders.Text = "Obteniendo pedidos...";
        try {
            HttpResponseMessage response = await client.GetAsync("http://localhost:3001/api/pedidos");
            if (response.IsSuccessStatusCode) {
                string json = await response.Content.ReadAsStringAsync();
                List<Order> list = new JavaScriptSerializer().Deserialize<List<Order>>(json);
                dgvPedidos.DataSource = list;

                // Formatear Columnas
                if (dgvPedidos.Columns["id"] != null) {
                    dgvPedidos.Columns["id"].HeaderText = "ID Pedido";
                    dgvPedidos.Columns["id"].Width = 80;
                    dgvPedidos.Columns["nombre_cliente"].HeaderText = "Cliente";
                    dgvPedidos.Columns["telefono_cliente"].HeaderText = "Contacto";
                    dgvPedidos.Columns["direccion_envio"].HeaderText = "Destino";
                    dgvPedidos.Columns["total"].HeaderText = "Total Neto ($)";
                    dgvPedidos.Columns["total"].DefaultCellStyle.Format = "C2";
                    dgvPedidos.Columns["estado"].HeaderText = "Estado de impresion";
                    dgvPedidos.Columns["created_at"].HeaderText = "Fecha de Compra";
                }
                lblStatusOrders.Text = string.Format("Carga lista. {0} pedidos en registro.", list.Count);
            }
        } catch (Exception ex) {
            lblStatusOrders.Text = "Error al conectar con API.";
            Console.WriteLine(ex);
        }
    }

    // Carga de Productos
    private async Task RefreshProductos() {
        lblStatusStock.Text = "Obteniendo catálogo...";
        try {
            HttpResponseMessage response = await client.GetAsync("http://localhost:3001/api/productos");
            if (response.IsSuccessStatusCode) {
                string json = await response.Content.ReadAsStringAsync();
                List<Product> list = new JavaScriptSerializer().Deserialize<List<Product>>(json);
                dgvProductos.DataSource = list;

                // Formatear Columnas
                if (dgvProductos.Columns["id"] != null) {
                    dgvProductos.Columns["id"].HeaderText = "ID Artíc.";
                    dgvProductos.Columns["id"].Width = 70;
                    dgvProductos.Columns["nombre"].HeaderText = "Artículo";
                    dgvProductos.Columns["categoria"].HeaderText = "Categoría";
                    dgvProductos.Columns["precio"].HeaderText = "Precio Unit.";
                    dgvProductos.Columns["precio"].DefaultCellStyle.Format = "C2";
                    dgvProductos.Columns["stock"].HeaderText = "Stock Disp.";
                    dgvProductos.Columns["activo"].HeaderText = "Estado (Activo)";
                    
                    // Omitir columnas no deseadas
                    if (dgvProductos.Columns["imagen_url"] != null) dgvProductos.Columns["imagen_url"].Visible = false;
                    if (dgvProductos.Columns["descripcion"] != null) dgvProductos.Columns["descripcion"].Visible = false;
                }
                lblStatusStock.Text = string.Format("Carga lista. {0} productos activos.", list.Count);
            }
        } catch (Exception ex) {
            lblStatusStock.Text = "Error al conectar con catálogo.";
            Console.WriteLine(ex);
        }
    }

    // Carga de Categorías
    private async Task RefreshCategorias() {
        try {
            HttpResponseMessage response = await client.GetAsync("http://localhost:3001/api/categorias");
            if (response.IsSuccessStatusCode) {
                string json = await response.Content.ReadAsStringAsync();
                allCategories = new JavaScriptSerializer().Deserialize<List<Category>>(json);
                cmbProdCategoria.Items.Clear();
                foreach (var cat in allCategories) {
                    cmbProdCategoria.Items.Add(cat.nombre);
                }
            }
        } catch (Exception ex) {
            Console.WriteLine("Error al refrescar categorías en el panel: " + ex.Message);
        }
    }

    private async Task RefreshSubcategorias() {
        try {
            HttpResponseMessage response = await client.GetAsync("http://localhost:3001/api/subcategorias");
            if (response.IsSuccessStatusCode) {
                string json = await response.Content.ReadAsStringAsync();
                allSubcategories = new JavaScriptSerializer().Deserialize<List<Subcategory>>(json);
                FilterSubcategories();
            }
        } catch (Exception ex) {
            Console.WriteLine("Error al refrescar subcategorías en el panel: " + ex.Message);
        }
    }

    private void FilterSubcategories() {
        cmbProdSubcategoria.Items.Clear();
        cmbProdSubcategoria.Text = "";
        string selectedCatName = cmbProdCategoria.Text;
        Category matchCat = allCategories.Find(c => c.nombre == selectedCatName);
        if (matchCat != null) {
            foreach (var sub in allSubcategories) {
                if (sub.categoria_id == matchCat.id) {
                    cmbProdSubcategoria.Items.Add(sub.nombre);
                }
            }
        }
    }

    private void DgvPedidos_SelectionChanged(object sender, EventArgs e) {
        if (dgvPedidos.SelectedRows.Count > 0) {
            Order o = (Order)dgvPedidos.SelectedRows[0].DataBoundItem;
            cmbEstado.Text = o.estado;
            cmbEstado.Enabled = true;
            btnActualizarEstado.Enabled = true;
        } else {
            cmbEstado.Enabled = false;
            btnActualizarEstado.Enabled = false;
        }
    }

    private async void BtnActualizarEstado_Click(object sender, EventArgs e) {
        if (dgvPedidos.SelectedRows.Count > 0) {
            Order o = (Order)dgvPedidos.SelectedRows[0].DataBoundItem;
            string nuevoEstado = cmbEstado.Text;

            try {
                var payload = new { estado = nuevoEstado };
                string json = new JavaScriptSerializer().Serialize(payload);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                HttpResponseMessage response = await client.PutAsync("http://localhost:3001/api/pedidos/" + o.id + "/estado", content);

                if (response.IsSuccessStatusCode) {
                    MessageBox.Show("¡Estado del pedido #" + o.id + " cambiado a: " + nuevoEstado + "!", "Operación Correcta", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    await RefreshPedidos();
                } else {
                    MessageBox.Show("Fallo al actualizar el estado del pedido.", "Error", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                }
            } catch (Exception ex) {
                MessageBox.Show("Error al conectar con la API: " + ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }

    private void BtnBrowse_Click(object sender, EventArgs e) {
        using (OpenFileDialog ofd = new OpenFileDialog()) {
            ofd.Filter = "Imágenes (*.png;*.jpg;*.jpeg;*.webp)|*.png;*.jpg;*.jpeg;*.webp";
            if (ofd.ShowDialog() == DialogResult.OK) {
                selectedImagePath = ofd.FileName;
                lblSelectedFile.Text = Path.GetFileName(ofd.FileName);
                lblSelectedFile.ForeColor = Color.FromArgb(13, 148, 136); // Verde
            }
        }
    }

    private async void BtnPublicar_Click(object sender, EventArgs e) {
        string nombre = txtProdNombre.Text.Trim();
        string categoria = cmbProdCategoria.Text.Trim();
        string subcategoria = cmbProdSubcategoria.Text.Trim();
        double precio = (double)numProdPrecio.Value;
        int stock = (int)numProdStock.Value;
        string descripcion = txtProdDescripcion.Text.Trim();

        if (string.IsNullOrEmpty(nombre) || string.IsNullOrEmpty(categoria) || string.IsNullOrEmpty(subcategoria) || precio <= 0) {
            MessageBox.Show("Por favor completa los campos obligatorios (*).", "Campos Incompletos", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        btnPublicar.Enabled = false;
        btnPublicar.Text = "ENVIANDO PUBLICACIÓN...";

        try {
            using (var content = new MultipartFormDataContent()) {
                content.Add(new StringContent(nombre), "nombre");
                content.Add(new StringContent(categoria), "categoria");
                content.Add(new StringContent(subcategoria), "subcategoria");
                content.Add(new StringContent(precio.ToString()), "precio");
                content.Add(new StringContent(stock.ToString()), "stock");
                content.Add(new StringContent(descripcion), "descripcion");

                if (!string.IsNullOrEmpty(selectedImagePath) && File.Exists(selectedImagePath)) {
                    var fileContent = new ByteArrayContent(File.ReadAllBytes(selectedImagePath));
                    string ext = Path.GetExtension(selectedImagePath).ToLower();
                    string mime = "image/jpeg";
                    if (ext == ".png") mime = "image/png";
                    else if (ext == ".webp") mime = "image/webp";

                    fileContent.Headers.ContentType = MediaTypeHeaderValue.Parse(mime);
                    content.Add(fileContent, "imagen", Path.GetFileName(selectedImagePath));
                }

                HttpResponseMessage response = await client.PostAsync("http://localhost:3001/api/productos", content);

                if (response.IsSuccessStatusCode) {
                    MessageBox.Show("¡Producto \"" + nombre + "\" publicado exitosamente en el catálogo!", "Publicación Exitosa", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    
                    // Limpiar formulario
                    txtProdNombre.Text = "";
                    cmbProdCategoria.Text = "";
                    cmbProdSubcategoria.Text = "";
                    numProdPrecio.Value = 0;
                    numProdStock.Value = 0;
                    txtProdDescripcion.Text = "";
                    selectedImagePath = "";
                    lblSelectedFile.Text = "Ninguna imagen seleccionada.";
                    lblSelectedFile.ForeColor = Color.Gray;

                    await RefreshProductos();
                    await RefreshCategorias();
                    await RefreshSubcategorias();
                } else {
                    string responseString = await response.Content.ReadAsStringAsync();
                    MessageBox.Show("Fallo al subir artículo: " + responseString, "Error", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                }
            }
        } catch (Exception ex) {
            MessageBox.Show("Error de red: " + ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
        } finally {
            btnPublicar.Enabled = true;
            btnPublicar.Text = "PUBLICAR PRODUCTO EN EL CATÁLOGO";
        }
    }

    private async void BtnDeleteProduct_Click(object sender, EventArgs e) {
        if (dgvProductos.SelectedRows.Count > 0) {
            Product p = (Product)dgvProductos.SelectedRows[0].DataBoundItem;
            
            if (p.activo == 0) {
                MessageBox.Show("Este producto ya está inactivo.", "Aviso", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }

            if (MessageBox.Show("¿Seguro de dehabilitar el producto \"" + p.nombre + "\"? Esto mantendrá su historial de ventas pero lo removerá del catálogo de clientes.", "Confirmación", MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes) {
                try {
                    HttpResponseMessage response = await client.DeleteAsync("http://localhost:3001/api/productos/" + p.id);
                    if (response.IsSuccessStatusCode) {
                        MessageBox.Show("Producto desactivado con éxito.", "Correcto", MessageBoxButtons.OK, MessageBoxIcon.Information);
                        await RefreshProductos();
                    } else {
                        MessageBox.Show("Error al desactivar el producto.", "Error", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }
                } catch (Exception ex) {
                    MessageBox.Show("Error de red: " + ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                }
            }
        } else {
            MessageBox.Show("Selecciona un producto en el listado para desactivar.", "Aviso", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}

// Punto de Entrada Principal
public class Program {
    [STAThread]
    public static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new LoginForm());
    }
}
