sap.ui.define([
  "sap/ui/core/mvc/Controller"
], function(Controller) {
  "use strict";
  
  return Controller.extend("training.controller.BaseController", {
    getModel: function(sName) {
      return this.getView().getModel(sName);
    }
  });
});