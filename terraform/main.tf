# 1. Terraform & Provider Declaration Block
terraform {
  required_version = ">= 1.0.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

# 2. Azure Provider Initialization
provider "azurerm" {
  features {}
}

# 3. Azure Resource Group (Central India)
resource "azurerm_resource_group" "rg" {
  name     = "rg-66toolkit-tf-prod"
  location = "centralindia"
}

# 4. Azure App Service Plan (Linux B1 Tier)
resource "azurerm_service_plan" "plan" {
  name                = "plan-66toolkit-tf"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  os_type             = "Linux"
  sku_name            = "B1"
}

# 5. Azure Container Registry (ACR)
resource "azurerm_container_registry" "acr" {
  name                = "acr66toolkittfprod"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
  admin_enabled       = true
}
