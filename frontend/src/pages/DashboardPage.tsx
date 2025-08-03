import React, { useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Paper,
  useTheme,
} from "@mui/material";
import { Announcement, Quiz, TrendingUp, People } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { fetchAnnouncements } from "../store/slices/announcementSlice";
import { fetchQuizzes } from "../store/slices/quizSlice";

const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const { user } = useAppSelector((state) => state.auth);
  const { announcements } = useAppSelector((state) => state.announcements);
  const { quizzes } = useAppSelector((state) => state.quizzes);

  useEffect(() => {
    dispatch(fetchAnnouncements({ limit: 5 }));
    dispatch(fetchQuizzes({ limit: 5 }));
  }, [dispatch]);

  const stats = [
    {
      title: t("navigation.announcements"),
      value: announcements.length,
      icon: <Announcement />,
      color: theme.palette.primary.main,
      path: "/announcements",
    },
    {
      title: t("navigation.quizzes"),
      value: quizzes.length,
      icon: <Quiz />,
      color: theme.palette.secondary.main,
      path: "/quizzes",
    },
    {
      title: "Active Users",
      value: "24",
      icon: <People />,
      color: theme.palette.success.main,
      path: "/analytics",
    },
    {
      title: "Completion Rate",
      value: "87%",
      icon: <TrendingUp />,
      color: theme.palette.warning.main,
      path: "/analytics",
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {t("common.dashboard")}
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Welcome back, {user?.firstName}! Here's what's happening today.
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Paper
              sx={{
                p: 2,
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                transition: "transform 0.2s",
                "&:hover": {
                  transform: "translateY(-2px)",
                },
              }}
              onClick={() => navigate(stat.path)}
            >
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: stat.color + "20",
                  color: stat.color,
                  mr: 2,
                }}
              >
                {stat.icon}
              </Box>
              <Box>
                <Typography variant="h4" fontWeight="bold">
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Announcements */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent {t("navigation.announcements")}
              </Typography>
              {announcements.length === 0 ? (
                <Typography color="text.secondary">
                  {t("announcements.noAnnouncements")}
                </Typography>
              ) : (
                announcements.slice(0, 3).map((announcement) => (
                  <Box key={announcement._id} sx={{ mb: 2, last: { mb: 0 } }}>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                        {announcement.title}
                      </Typography>
                      <Chip
                        label={announcement.priority}
                        size="small"
                        color={
                          announcement.priority === "high"
                            ? "error"
                            : announcement.priority === "medium"
                            ? "warning"
                            : "default"
                        }
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {announcement.content}
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate("/announcements")}>
                View All
              </Button>
              {user?.role === "admin" && (
                <Button
                  size="small"
                  onClick={() => navigate("/announcements/create")}
                >
                  Create New
                </Button>
              )}
            </CardActions>
          </Card>
        </Grid>

        {/* Recent Quizzes */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Available {t("navigation.quizzes")}
              </Typography>
              {quizzes.length === 0 ? (
                <Typography color="text.secondary">
                  {t("quizzes.noQuizzes")}
                </Typography>
              ) : (
                quizzes.slice(0, 3).map((quiz) => (
                  <Box key={quiz._id} sx={{ mb: 2, last: { mb: 0 } }}>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                        {quiz.title}
                      </Typography>
                      <Chip
                        label={quiz.difficulty}
                        size="small"
                        color={
                          quiz.difficulty === "hard"
                            ? "error"
                            : quiz.difficulty === "medium"
                            ? "warning"
                            : "success"
                        }
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {quiz.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {quiz.totalQuestions} questions • {quiz.timeLimit} minutes
                    </Typography>
                  </Box>
                ))
              )}
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate("/quizzes")}>
                View All
              </Button>
              {user?.role === "admin" && (
                <Button
                  size="small"
                  onClick={() => navigate("/quizzes/create")}
                >
                  Create New
                </Button>
              )}
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
