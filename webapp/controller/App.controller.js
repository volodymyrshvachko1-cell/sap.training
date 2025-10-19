sap.ui.define([
  "./Base.controller",
  "../model/models",
  "sap/ui/model/json/JSONModel",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"
], function(BaseController, models, JSONModel, Filter, FilterOperator) {
  "use strict";

  return BaseController.extend("training.controller.App", {

    onInit: function() {
      const oBooksModel = models.createBooksModel();
      this.getView().setModel(oBooksModel, "books");


      oBooksModel.attachRequestCompleted(() => {
          const aBooks = oBooksModel.getProperty("/Books");
          const aGenres = [...new Set(aBooks.map(b => b.Genre))];
          const oGenreModel = new JSONModel(aGenres.map(g => ({ key: g, text: g })));
          this.getView().setModel(oGenreModel, "genre"); // модель жанров
        });
    },

    onAddRecord: function() {
      this.byId("addDialog").open();
    },

    onDialogClose: function() {
      this.byId("addDialog").close();
    },

    onSaveRecord: function() {
      const oModel = this.getModel("books");
      const aBooks = oModel.getProperty("/Books") || [];

      const oNewBook = {
        ID: Date.now().toString(),
        Name: this.byId("inpName").getValue(),
        Author: this.byId("inpAuthor").getValue(),
        Genre: this.byId("inpGenre").getValue(),
        ReleaseDate: this.byId("inpDate").getDateValue()?.toISOString().slice(0,10) || "",
        AvailableQuantity: parseInt(this.byId("inpQuantity").getValue(),10) || 0,
        editMode: false
      };

      oModel.setProperty("/Books", [...aBooks, oNewBook]);

      ["inpName","inpAuthor","inpGenre","inpDate","inpQuantity"].forEach(id => this.byId(id).setValue(""));
      this.onDialogClose();
    },

    onDeleteRecord: function() {
      const oTable = this.byId("booksTable");
      const oSelected = oTable.getSelectedItem();
      if (!oSelected) return;

      const sPath = oSelected.getBindingContext("books").getPath();
      const iIndex = parseInt(sPath.split("/")[2],10);

      const oModel = this.getModel("books");
      const aBooks = oModel.getProperty("/Books");
      oModel.setProperty("/Books", aBooks.filter((_, index) => index !== iIndex));

      oTable.removeSelections(true);
    },

    onSortByNameAsc: function() { this.onSort("Name", false); },
    onSortByNameDesc: function() { this.onSort("Name", true); },

    onSort: function(sField,bDescending){
      const oModel = this.getModel("books");
      const aBooks = oModel.getProperty("/Books");
      if(!aBooks) return;

      const aSorted = [...aBooks].sort((a,b)=>{
        const vA = a[sField]; const vB = b[sField];
        if(typeof vA==="number" && typeof vB==="number") return bDescending? vB-vA: vA-vB;
        if(sField==="ReleaseDate"){ const tA=new Date(vA).getTime(), tB=new Date(vB).getTime(); return bDescending? tB-tA: tA-tB; }
        return bDescending? vB.localeCompare(vA): vA.localeCompare(vB);
      });
      oModel.setProperty("/Books", aSorted);
    },

    onApplyFilter: function() {
      const oTable = this.byId("booksTable");
      const oBinding = oTable.getBinding("items");

      const sTitle = this.byId("filterTitle").getValue();
      const sGenre = this.byId("filterGenre").getSelectedKey();

      const aFilters = [];

      if(sTitle) {
          aFilters.push(new Filter("Name", FilterOperator.Contains, sTitle));
      }

      if(sGenre) {
          aFilters.push(new Filter("Genre", FilterOperator.EQ, sGenre));
      }

      oBinding.filter(aFilters);
    },

    onClearFilter: function() {
      const oTable = this.byId("booksTable");
      const oBinding = oTable.getBinding("items");

      this.byId("filterTitle").setValue("");
      this.byId("filterGenre").setSelectedKey("");

      oBinding.filter([]);
    },

    onEditSave: function(oEvent) {
      const oButton = oEvent.getSource();
      const oContext = oButton.getBindingContext("books");
      const oData = oContext.getObject();
      const oModel = this.getModel("books");

      oModel.setProperty(oContext.getPath() + "/editMode", !oData.editMode);
    }

  });
});