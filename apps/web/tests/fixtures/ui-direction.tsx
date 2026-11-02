import * as React from "react";
import { createRoot } from "react-dom/client";

import { DirectionProvider } from "../../src/components/ui/direction";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../src/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../src/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../src/components/ui/sheet";
import { Switch } from "../../src/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../../src/components/ui/tabs";
import { Slider } from "../../src/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../src/components/ui/popover";

function DirectionFixture() {
  const params = new URLSearchParams(window.location.search);
  const [direction, setDirection] = React.useState<"ltr" | "rtl">(
    params.get("dir") === "rtl" ? "rtl" : "ltr",
  );
  const component = params.get("component");

  return (
    <DirectionProvider direction={direction}>
      <main dir={direction} className="p-10">
        <button
          id="change-direction"
          onClick={() => setDirection(direction === "rtl" ? "ltr" : "rtl")}
        >
          Change direction
        </button>
        {component === "controls" && (
          <>
            <Select defaultValue="first">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="first">First</SelectItem>
                  <SelectItem value="second">Second</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Tabs defaultValue="first">
              <TabsList>
                <TabsTrigger value="first">First</TabsTrigger>
                <TabsTrigger value="second">Second</TabsTrigger>
              </TabsList>
            </Tabs>
            <Slider defaultValue={[25]} aria-label="Value" />
          </>
        )}
        {component === "switch" && (
          <>
            <Switch aria-label="Enabled" />
            <Switch aria-label="Explicit LTR" dir="ltr" defaultChecked />
            <Switch aria-label="Disabled" disabled />
          </>
        )}
        {component === "dialog" && (
          <Dialog defaultOpen>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>العنوان Title</DialogTitle>
                <DialogDescription>Description</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        )}
        {component === "alert" && (
          <AlertDialog defaultOpen>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>العنوان Title</AlertDialogTitle>
                <AlertDialogDescription>Description</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {component === "sheet" && (
          <Sheet defaultOpen>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>العنوان Title</SheetTitle>
                <SheetDescription>Description</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        )}
        {component === "menu" && (
          <DropdownMenu>
            <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuCheckboxItem checked>
                  Selected
                </DropdownMenuCheckboxItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>Nested</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {(component === "popover" || component === "popover-override") && (
          <Popover defaultOpen>
            <PopoverTrigger>Popover</PopoverTrigger>
            <PopoverContent
              dir={component === "popover-override" ? "ltr" : undefined}
            >
              العنوان Title
            </PopoverContent>
          </Popover>
        )}
      </main>
    </DirectionProvider>
  );
}

createRoot(document.getElementById("root")!).render(<DirectionFixture />);
