import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  useTheme,
  useMediaQuery,
  Collapse,
} from "@mui/material";
import {
  Dashboard,
  Announcement,
  Quiz,
  AdminPanelSettings,
  ExpandLess,
  ExpandMore,
  Add,
  Analytics,
} from "@mui/icons-material";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppSelector, useAppDispatch } from "../../store/hooks";
import { setSidebarOpen } from "../../store/slices/uiSlice";

const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen } = useAppSelector((state) => state.ui);

  const [adminOpen, setAdminOpen] = useState(false);

  const sidebarWidth = 280;

  const handleDrawerClose = () => {
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    handleDrawerClose();
  };

  const isActive = (path: string) => {
    return (
      location.pathname === path || location.pathname.startsWith(path + "/")
    );
  };

  const menuItems = [
    {
      text: t("common.dashboard"),
      icon: <Dashboard />,
      path: "/",
      active: location.pathname === "/",
    },
    {
      text: t("navigation.announcements"),
      icon: <Announcement />,
      path: "/announcements",
      active: isActive("/announcements"),
    },
    {
      text: t("navigation.quizzes"),
      icon: <Quiz />,
      path: "/quizzes",
      active: isActive("/quizzes"),
    },
  ];

  const adminItems = [
    {
      text: t("navigation.createAnnouncement"),
      icon: <Add />,
      path: "/announcements/create",
      active: isActive("/announcements/create"),
    },
    {
      text: t("navigation.createQuiz"),
      icon: <Add />,
      path: "/quizzes/create",
      active: isActive("/quizzes/create"),
    },
    {
      text: t("navigation.analytics"),
      icon: <Analytics />,
      path: "/analytics",
      active: isActive("/analytics"),
    },
  ];

  const drawer = (
    <Box>
      <Box sx={{ height: 64 }} /> {/* Header height */}
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              onClick={() => handleNavigate(item.path)}
              selected={item.active}
              sx={{
                "&.Mui-selected": {
                  backgroundColor: theme.palette.primary.main + "20",
                  borderRight: `3px solid ${theme.palette.primary.main}`,
                  "&:hover": {
                    backgroundColor: theme.palette.primary.main + "30",
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: item.active ? theme.palette.primary.main : "inherit",
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      {/* Admin Section */}
      {user?.role === "admin" && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={() => setAdminOpen(!adminOpen)}>
                <ListItemIcon>
                  <AdminPanelSettings />
                </ListItemIcon>
                <ListItemText primary={t("navigation.admin")} />
                {adminOpen ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>
            <Collapse in={adminOpen} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {adminItems.map((item) => (
                  <ListItem key={item.text} disablePadding>
                    <ListItemButton
                      sx={{ pl: 4 }}
                      onClick={() => handleNavigate(item.path)}
                      selected={item.active}
                    >
                      <ListItemIcon
                        sx={{
                          color: item.active
                            ? theme.palette.primary.main
                            : "inherit",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText primary={item.text} />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Collapse>
          </List>
        </>
      )}
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{
        width: { md: sidebarOpen ? sidebarWidth : 0 },
        flexShrink: { md: 0 },
      }}
    >
      <Drawer
        variant={isMobile ? "temporary" : "persistent"}
        open={sidebarOpen}
        onClose={handleDrawerClose}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: sidebarWidth,
            borderRight: `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
