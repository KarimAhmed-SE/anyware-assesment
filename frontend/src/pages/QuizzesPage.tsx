import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Pagination,
  LinearProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Quiz as QuizIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchQuizzes, deleteQuiz } from "../store/slices/quizSlice";

const QuizzesPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { quizzes, isLoading, pagination } = useAppSelector(
    (state) => state.quizzes
  );
  const { user } = useAppSelector((state) => state.auth);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [page, setPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<string | null>(null);

  useEffect(() => {
    const filters = {
      search: searchTerm,
      category: categoryFilter,
      difficulty: difficultyFilter,
      page,
      limit: 12,
    };
    dispatch(fetchQuizzes(filters));
  }, [dispatch, searchTerm, categoryFilter, difficultyFilter, page]);

  const handleDeleteClick = (id: string) => {
    setQuizToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (quizToDelete) {
      await dispatch(deleteQuiz(quizToDelete));
      setDeleteDialogOpen(false);
      setQuizToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "success";
      case "medium":
        return "warning";
      case "hard":
        return "error";
      default:
        return "default";
    }
  };

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch =
      quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || quiz.category === categoryFilter;
    const matchesDifficulty =
      !difficultyFilter || quiz.difficulty === difficultyFilter;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const categories = [
    "technology",
    "science",
    "history",
    "language",
    "math",
    "general",
  ];
  const difficulties = ["easy", "medium", "hard"];

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" gutterBottom>
          {t("navigation.quizzes")}
        </Typography>
        {user?.role === "admin" && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/quizzes/new")}
          >
            Create Quiz
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            fullWidth
            label="Search quizzes"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            variant="outlined"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              value={categoryFilter}
              label="Category"
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl fullWidth>
            <InputLabel>Difficulty</InputLabel>
            <Select
              value={difficultyFilter}
              label="Difficulty"
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              <MenuItem value="">All Difficulties</MenuItem>
              {difficulties.map((difficulty) => (
                <MenuItem key={difficulty} value={difficulty}>
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Quizzes Grid */}
      {isLoading ? (
        <Box sx={{ width: "100%", mb: 2 }}>
          <LinearProgress />
          <Typography sx={{ mt: 2, textAlign: "center" }}>
            Loading quizzes...
          </Typography>
        </Box>
      ) : filteredQuizzes.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <QuizIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No quizzes found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {user?.role === "admin"
              ? "Create your first quiz to get started."
              : "Check back later for new quizzes."}
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {filteredQuizzes.map((quiz) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={quiz._id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "start",
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        component="h2"
                        sx={{ fontWeight: "bold" }}
                      >
                        {quiz.title}
                      </Typography>
                      <Chip
                        label={quiz.difficulty}
                        size="small"
                        color={getDifficultyColor(quiz.difficulty) as any}
                      />
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2 }}
                    >
                      {quiz.description.length > 120
                        ? `${quiz.description.substring(0, 120)}...`
                        : quiz.description}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                      }}
                    >
                      <Chip
                        label={quiz.category}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="body2" color="text.secondary">
                        {quiz.questions.length} questions
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        Time limit:{" "}
                        {quiz.timeLimit ? `${quiz.timeLimit}min` : "No limit"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(quiz.createdAt)}
                      </Typography>
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                      By {quiz.createdBy}
                    </Typography>
                  </CardContent>

                  <CardActions
                    sx={{ justifyContent: "space-between", flexWrap: "wrap" }}
                  >
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<PlayIcon />}
                      onClick={() => navigate(`/quizzes/${quiz._id}/take`)}
                      sx={{ mb: { xs: 1, sm: 0 } }}
                    >
                      Take Quiz
                    </Button>

                    <Box>
                      <Button
                        size="small"
                        onClick={() => navigate(`/quizzes/${quiz._id}`)}
                      >
                        View Details
                      </Button>

                      {user?.role === "admin" && (
                        <>
                          <Button
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() =>
                              navigate(`/quizzes/${quiz._id}/edit`)
                            }
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={() => handleDeleteClick(quiz._id)}
                          >
                            Delete
                          </Button>
                        </>
                      )}
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
              <Pagination
                count={pagination.pages}
                page={page}
                onChange={(_, newPage) => setPage(newPage)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Quiz</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this quiz? This action cannot be
            undone and will remove all associated data.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for Mobile */}
      {user?.role === "admin" && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{
            position: "fixed",
            bottom: 16,
            right: 16,
            display: { xs: "flex", md: "none" },
          }}
          onClick={() => navigate("/quizzes/new")}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
};

export default QuizzesPage;
